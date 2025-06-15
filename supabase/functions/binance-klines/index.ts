
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { EdgeCache } from "../_shared/cache.ts"
import { withRetry } from "../_shared/retry.ts"

const BINANCE_API_URL = "https://api.binance.us/api/v3/klines"
const DEFAULT_SYMBOL = "ETHUSDT"
const DEFAULT_INTERVAL = "1d"
const DEFAULT_LIMIT = 30

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

class BinanceKlinesError extends Error {
  constructor(
    message: string, 
    public status: number, 
    public symbol?: string,
    public originalError?: any
  ) {
    super(message);
    this.name = 'BinanceKlinesError';
  }
}

async function fetchKlineData(symbol: string, interval: string, limit: number): Promise<any[]> {
  const cacheKey = `binance_klines_${symbol}_${interval}_${limit}`;
  
  // Cache TTL based on interval
  const cacheTTL = getCacheTTL(interval);
  
  // Check cache first
  const cached = EdgeCache.get(cacheKey);
  if (cached) {
    console.log(`Cache hit for klines ${symbol} ${interval}`);
    return cached;
  }

  console.log(`Fetching fresh klines data for ${symbol} ${interval}`);
  
  const response = await withRetry(
    async () => {
      const url = `${BINANCE_API_URL}?symbol=${symbol}&interval=${interval}&limit=${limit}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        const errorBody = await res.text().catch(() => 'No error details');
        throw new BinanceKlinesError(
          `Binance klines API error for ${symbol}`,
          res.status,
          symbol,
          errorBody
        );
      }
      
      return res;
    },
    {
      maxRetries: 3,
      baseDelay: 1000,
      retryCondition: (error) => {
        return error?.status >= 500 || error?.status === 429;
      }
    }
  );

  const data = await response.json();
  
  // Process and format the data
  const formattedData = data.map((kline: any[]) => ({
    date: interval === "1h" || interval === "4h"
      ? new Date(kline[0]).toISOString().slice(0, 16).replace("T", " ")
      : new Date(kline[0]).toISOString().split('T')[0],
    price: parseFloat(kline[4]),
    open: parseFloat(kline[1]),
    high: parseFloat(kline[2]),
    low: parseFloat(kline[3]),
    close: parseFloat(kline[4]),
    volume: parseFloat(kline[5]),
  }));
  
  // Cache the successful response
  EdgeCache.set(cacheKey, formattedData, cacheTTL);
  
  return formattedData;
}

function getCacheTTL(interval: string): number {
  // Cache TTL in minutes based on interval
  switch (interval) {
    case '1m': return 0.5; // 30 seconds
    case '5m': return 2;   // 2 minutes
    case '1h': return 15;  // 15 minutes
    case '4h': return 60;  // 1 hour
    case '1d': return 240; // 4 hours
    case '1w': return 720; // 12 hours
    default: return 5;     // 5 minutes default
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    let symbol = DEFAULT_SYMBOL;
    let interval = DEFAULT_INTERVAL;
    let limit = DEFAULT_LIMIT;

    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      
      if (body && typeof body.symbol === 'string') {
        symbol = body.symbol;
      }
      
      if (body && typeof body.interval === 'string') {
        interval = body.interval;
      }
      
      if (body && typeof body.limit !== "undefined") {
        const parsedLimit = Number(body.limit);
        if (!isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 1000) {
          limit = parsedLimit;
        }
      }
    }

    console.log(`Processing klines request: ${symbol} ${interval} limit=${limit}`);
    
    const formattedData = await fetchKlineData(symbol, interval, limit);

    return new Response(
      JSON.stringify(formattedData),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error('Klines edge function error:', error);
    
    let errorResponse = {
      error: 'Error interno del servidor',
      details: error.message
    };

    if (error instanceof BinanceKlinesError) {
      errorResponse = {
        error: `Error de API de Binance (klines) para ${error.symbol || 'unknown'}`,
        details: error.message,
        status: error.status,
        symbol: error.symbol
      };
    }

    return new Response(
      JSON.stringify(errorResponse),
      {
        status: error.status || 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
})
