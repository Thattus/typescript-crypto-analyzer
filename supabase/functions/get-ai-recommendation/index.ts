
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function constructPrompt(term: string, indicators: Record<string, boolean>): string {
    const enabledIndicators = Object.keys(indicators).filter(key => indicators[key]);
    if (enabledIndicators.length === 0) {
        return "No indicators selected."
    }

    const indicatorMap: Record<string, string> = {
        rsi: "RSI (Índice de Fuerza Relativa)",
        macd: "MACD (Convergencia/Divergencia de Medias Móviles)",
        movingAverages: "Medias Móviles",
        sentimientoNoticias: "Sentimiento en Noticias",
        sentimientoSocial: "Sentimiento en Redes Sociales",
        whaleActivity: "Actividad de Ballenas (Grandes Tenedores)",
        adopcion: "Nivel de Adopción de la Tecnología",
        desarrollo: "Actividad de Desarrollo en el Protocolo",
        tokenomics: "Tokenomics (Economía del Token)",
    };
    
    const translatedIndicators = enabledIndicators.map(i => indicatorMap[i] || i).join(', ');

    const termTranslation: Record<string, string> = {
        corto: "corto plazo",
        mediano: "mediano plazo",
        largo: "largo plazo"
    }

    return `Eres un analista experto en criptomonedas. Basado en los siguientes indicadores técnicos para Ethereum (ETH) en un análisis de ${termTranslation[term] || term}, proporciona una recomendación de trading. Los indicadores a considerar son: ${translatedIndicators}.
    
Tu respuesta DEBE ser un objeto JSON válido, sin texto adicional ni explicaciones fuera del JSON. El objeto debe tener exactamente dos claves:
1. "recommendation": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
2. "description": Un string con una explicación muy breve (máximo 15 palabras) en español sobre la recomendación.

Ejemplo de respuesta válida:
{
  "recommendation": "COMPRAR",
  "description": "Señales alcistas indican una posible subida de precio."
}
`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { term, indicators } = await req.json()

    if (!term || !indicators) {
        return new Response(JSON.stringify({ error: "Faltan los parámetros 'term' e 'indicators'" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
    }
    
    const prompt = constructPrompt(term, indicators);
    
    if (prompt === "No indicators selected.") {
        const data = {
            recommendation: "SIN DATOS",
            description: "Seleccione al menos un indicador."
        }
        return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mistralai/mistral-7b-instruct',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("OpenRouter API Error:", errorBody);
        throw new Error(`La solicitud a OpenRouter falló con estado ${response.status}: ${errorBody}`)
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0].message.content;

    const data = JSON.parse(content);
    
    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    console.error("Function Error:", error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
