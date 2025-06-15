
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const BINANCE_API_URL = "https://api.binance.us/api/v3/ticker/24hr"
const DEFAULT_SYMBOL = "ETHUSDT"

serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Opciones de pre-vuelo CORS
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

    const response = await fetch(`${BINANCE_API_URL}?symbol=${symbol}`)

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`La solicitud a la API de Binance falló con estado ${response.status}: ${errorBody}`)
    }

    const data = await response.json()

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
