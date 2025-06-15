
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const BINANCE_API_URL = "https://api.binance.us/api/v3/klines"
const DEFAULT_SYMBOL = "ETHUSDT"
const INTERVAL = "1d"
const LIMIT = "30"

serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  let symbol = DEFAULT_SYMBOL;
  try {
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (body && typeof body.symbol === 'string') {
        symbol = body.symbol;
      }
    }

    const response = await fetch(
      `${BINANCE_API_URL}?symbol=${symbol}&interval=${INTERVAL}&limit=${LIMIT}`
    )

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`La solicitud a la API de Binance (klines) falló con estado ${response.status}: ${errorBody}`)
    }

    const data = await response.json()

    // Formatea los datos para el gráfico
    const formattedData = data.map((kline: any[]) => ({
      date: new Date(kline[0]).toISOString().split('T')[0],
      price: parseFloat(kline[4]),
    }));

    return new Response(
      JSON.stringify(formattedData),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
