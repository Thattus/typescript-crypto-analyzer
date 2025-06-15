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

    return `Eres un analista experto en criptomonedas. Tu tarea es generar una recomendación de trading para Ethereum (ETH). Simula que has realizado un análisis exhaustivo para un horizonte de ${termTranslation[term] || term}, enfocándote en los siguientes indicadores: ${translatedIndicators}.

Para que la simulación sea realista, tus recomendaciones deben ser variadas en diferentes llamadas. No te limites a 'MANTENER'. Para esta solicitud, genera UNA SOLA recomendación (COMPRA FUERTE, COMPRAR, MANTENER, VENDER, VENTA FUERTE) basada en una interpretación plausible de los indicadores que te doy.

Tu respuesta DEBE ser un objeto JSON válido, sin texto adicional ni explicaciones fuera del JSON. El objeto debe tener exactamente dos claves:
1. "recommendation": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
2. "description": Un string con una explicación muy breve (máximo 15 palabras) en español que justifique tu recomendación simulada.

Ejemplo de respuesta válida:
{
  "recommendation": "COMPRAR",
  "description": "El RSI muestra sobreventa y el MACD está a punto de cruzar al alza."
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
        temperature: 0.7,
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
    console.log("Raw AI response content:", content);

    let data;
    try {
      data = JSON.parse(content);
    } catch (e) {
      console.warn("Could not parse JSON directly. Attempting to extract from string.", e.message);
      // Use a non-greedy regex to find the first JSON object
      const jsonMatch = content.match(/\{[\s\S]*?\}/);
      if (jsonMatch && jsonMatch[0]) {
        try {
          data = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          console.error("Failed to parse extracted JSON.", e2.message);
          throw new Error("La respuesta de la IA no contiene un JSON válido.");
        }
      } else {
        console.error("No JSON object found in response string.");
        throw new Error("No se pudo encontrar un JSON en la respuesta de la IA.");
      }
    }
    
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
