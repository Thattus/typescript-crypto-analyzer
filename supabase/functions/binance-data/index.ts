
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const BINANCE_API_URL = "https://api1.binance.com/api/v3/ticker/24hr"
const SYMBOL = "ETHUSDT"

serve(async (req) => {
  // Este encabezado es necesario para que los navegadores permitan
  // las solicitudes desde tu aplicación a esta función.
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Responde inmediatamente a las solicitudes 'OPTIONS' de pre-vuelo.
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const response = await fetch(`${BINANCE_API_URL}?symbol=${SYMBOL}`)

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

