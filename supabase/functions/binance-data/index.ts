
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { EdgeCache } from "../_shared/cache.ts"
import { withRetry } from "../_shared/retry.ts"

const BINANCE_API_URL = "https://api.binance.us/api/v3/ticker/24hr"
const DEFAULT_SYMBOLS = ["ETHUSDT", "BTCUSDT"]

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Enhanced error handling
class BinanceApiError extends Error {
  constructor(
    message: string, 
    public status: number, 
    public symbol?: string,
    public originalError?: any
  ) {
    super(message);
    this.name = 'BinanceApiError';
  }
}

async function fetchBinanceData(symbol: string): Promise<any> {
  const cacheKey = `binance_ticker_${symbol}`;
  
  // Check cache first (TTL: 30 seconds for ticker data)
  const cached = EdgeCache.get(cacheKey);
  if (cached) {
    console.log(`Cache hit for ${symbol}`);
    return cached;
  }

  console.log(`Fetching fresh data for ${symbol}`);
  
  const response = await withRetry(
    async () => {
      const res = await fetch(`${BINANCE_API_URL}?symbol=${symbol}`);
      
      if (!res.ok) {
        const errorBody = await res.text().catch(() => 'No error details');
        throw new BinanceApiError(
          `Binance API error for ${symbol}`,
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
        // Retry on server errors and rate limits
        return error?.status >= 500 || error?.status === 429;
      }
    }
  );

  const data = await response.json();
  
  // Cache the successful response for 30 seconds
  EdgeCache.set(cacheKey, data, 0.5);
  
  return data;
}

async function fetchMultipleSymbols(symbols: string[]): Promise<{ [symbol: string]: any }> {
  console.log(`Fetching data for symbols: ${symbols.join(', ')}`);
  
  // Fetch all symbols in parallel
  const promises = symbols.map(async (symbol) => {
    try {
      const data = await fetchBinanceData(symbol);
      return { symbol, data, error: null };
    } catch (error) {
      console.error(`Error fetching ${symbol}:`, error);
      return { 
        symbol, 
        data: null, 
        error: {
          message: error.message,
          status: error.status || 500,
          type: error.name || 'UnknownError'
        }
      };
    }
  });

  const results = await Promise.all(promises);
  
  // Transform results into object format
  const response: { [symbol: string]: any } = {};
  const errors: any[] = [];
  
  results.forEach(({ symbol, data, error }) => {
    if (error) {
      errors.push({ symbol, error });
      response[symbol] = { error };
    } else {
      response[symbol] = data;
    }
  });

  // Log any errors but don't fail the entire request
  if (errors.length > 0) {
    console.log('Partial errors occurred:', errors);
  }

  return response;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    let symbols = DEFAULT_SYMBOLS;
    let singleSymbol = false;

    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      
      if (body?.symbol && typeof body.symbol === 'string') {
        // Single symbol request (backward compatibility)
        symbols = [body.symbol];
        singleSymbol = true;
      } else if (body?.symbols && Array.isArray(body.symbols)) {
        // Multiple symbols request
        symbols = body.symbols.filter(s => typeof s === 'string');
        if (symbols.length === 0) {
          symbols = DEFAULT_SYMBOLS;
        }
      }
    }

    const data = await fetchMultipleSymbols(symbols);
    
    // If single symbol was requested, return just that data for backward compatibility
    if (singleSymbol) {
      const symbol = symbols[0];
      const symbolData = data[symbol];
      
      if (symbolData?.error) {
        throw new BinanceApiError(
          symbolData.error.message,
          symbolData.error.status,
          symbol
        );
      }
      
      return new Response(
        JSON.stringify(symbolData),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Return multiple symbols data
    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error('Edge function error:', error);
    
    let errorResponse = {
      error: 'Error interno del servidor',
      details: error.message
    };

    if (error instanceof BinanceApiError) {
      errorResponse = {
        error: `Error de API de Binance (${error.symbol || 'unknown'})`,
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
