
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const BINANCE_API_URL = "https://api.binance.us/api/v3/klines"
const DEFAULT_SYMBOL = "ETHUSDT"
const DEFAULT_INTERVAL = "1d"
const DEFAULT_LIMIT = 30

// Helper to parse string params safely
function getParam<T>(obj: Record<string, unknown>, key: string, fallback: T): T {
  const value = obj[key];
  if (typeof fallback === "number") {
    const n = Number(value);
    return isNaN(n) ? fallback : (n as T);
  }
  if (typeof fallback === "string") {
    return typeof value === "string" ? (value as T) : fallback;
  }
  return fallback;
}

serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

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
      // Accept interval & limit as optional customizations (for time range selector)
      if (body && typeof body.interval === 'string') {
        interval = body.interval;
      }
      if (body && typeof body.limit !== "undefined") {
        const n = Number(body.limit);
        if (!isNaN(n)) {
          limit = n;
        }
      }
    }

    const response = await fetch(
      `${BINANCE_API_URL}?symbol=${symbol}&interval=${interval}&limit=${limit}`
    )

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`La solicitud a la API de Binance (klines) falló con estado ${response.status}: ${errorBody}`)
    }

    const data = await response.json()

    // Formatea los datos para el gráfico
    const formattedData = data.map((kline: any[]) => ({
      date: interval === "1h" || interval === "4h"
        ? new Date(kline[0]).toISOString().slice(0, 16).replace("T", " ") // fecha corta con hora
        : new Date(kline[0]).toISOString().split('T')[0], // solo la fecha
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
