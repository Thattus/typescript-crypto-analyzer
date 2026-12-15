import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { EdgeCache } from "../_shared/cache.ts"
import { withRetry } from "../_shared/retry.ts"

const ETHERSCAN_API_KEY = Deno.env.get("ETHERSCAN_API_KEY") || "";
const ETHERSCAN_API_URL = "https://api.etherscan.io/api";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface WhaleData {
  week: number;
  month: number;
  year: number;
}

async function getWhaleData(): Promise<WhaleData> {
  const cacheKey = 'whale_data';
  const cacheTTL = 5 * 60; // 5 minutos

  // Check cache first
  const cached = EdgeCache.get(cacheKey);
  if (cached) {
    console.log('Cache hit for whale data');
    return cached;
  }

  console.log('Fetching fresh whale data');

  // Obtener el total de ETH en circulación
  const totalSupplyResponse = await withRetry(
    async () => {
      const url = `${ETHERSCAN_API_URL}?module=stats&action=ethsupply&apikey=${ETHERSCAN_API_KEY}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`Error fetching total supply: ${res.statusText}`);
      }
      
      return res;
    },
    {
      maxRetries: 3,
      baseDelay: 1000,
    }
  );

  const totalSupplyData = await totalSupplyResponse.json();
  const totalSupply = parseFloat(totalSupplyData.result) / 1e18; // Convertir de Wei a ETH

  // Obtener las top wallets con más de 10,000 ETH
  const topWalletsResponse = await withRetry(
    async () => {
      const url = `${ETHERSCAN_API_URL}?module=account&action=balance&address=0x0000000000000000000000000000000000000000&tag=latest&apikey=${ETHERSCAN_API_KEY}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`Error fetching top wallets: ${res.statusText}`);
      }
      
      return res;
    },
    {
      maxRetries: 3,
      baseDelay: 1000,
    }
  );

  const topWalletsData = await topWalletsResponse.json();
  const whaleBalance = parseFloat(topWalletsData.result) / 1e18; // Convertir de Wei a ETH

  // Calcular porcentajes
  const whalePercentage = (whaleBalance / totalSupply) * 100;

  const data: WhaleData = {
    week: whalePercentage,
    month: whalePercentage,
    year: whalePercentage,
  };

  // Cache the successful response
  EdgeCache.set(cacheKey, data, cacheTTL);

  return data;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { asset } = await req.json();

    if (asset !== "ETH") {
      throw new Error("Solo ETH está soportado actualmente");
    }

    const data = await getWhaleData();

    return new Response(
      JSON.stringify(data),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    );
  }
}); 