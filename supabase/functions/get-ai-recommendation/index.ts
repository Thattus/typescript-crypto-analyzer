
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

    const termMap: Record<string, any> = {
        corto: {
            plazo: "corto plazo (1-7 días)",
            ejemplo: `{
                "tendencia": "Lateral con sesgo alcista",
                "analisis": "El RSI (45) está en zona neutral, pero el MACD muestra un posible cruce alcista inminente. Volumen estable.",
                "recomendacion": "COMPRAR",
                "justificacion": "Potencial de ruptura al alza en el corto plazo si el volumen aumenta."
            }`
        },
        mediano: {
            plazo: "mediano plazo (1 semana - 3 meses)",
            ejemplo: `{
                "tendencia": "Acumulación",
                "analisis": "El precio se mantiene sobre el soporte clave de $3,000. El sentimiento en redes es ligeramente positivo.",
                "recomendacion": "MANTENER",
                "justificacion": "Esperar una confirmación de la tendencia antes de tomar una posición más fuerte."
            }`
        },
        largo: {
            plazo: "largo plazo (3-5 años)",
            ejemplo: `{
                "tendencia": "Alcista estructural",
                "analisis": "La adopción institucional sigue creciendo y el desarrollo del protocolo es constante. Tokenomics sólidos.",
                "recomendacion": "COMPRA FUERTE",
                "justificacion": "Los fundamentales a largo plazo para Ethereum siguen siendo muy positivos."
            }`
        }
    };

    const termInfo = termMap[term] || termMap['corto'];

    return `Eres un analista experto en criptomonedas. Tu tarea es generar un análisis de trading para Ethereum (ETH) para un horizonte de ${termInfo.plazo}, enfocándote en los siguientes indicadores simulados: ${translatedIndicators}.

Para que la simulación sea realista, tus análisis deben ser variados y plausibles. Basa tu recomendación en una interpretación creíble de los indicadores seleccionados.

Tu respuesta DEBE ser un objeto JSON válido, sin texto adicional ni explicaciones fuera del JSON. El objeto debe tener exactamente cuatro claves:
1. "tendencia": Un string breve describiendo la tendencia actual (ej: "Alcista", "Bajista", "Lateral", "Acumulación").
2. "analisis": Un string con un análisis conciso (máximo 25 palabras) basado en los indicadores.
3. "recomendacion": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
4. "justificacion": Un string con una justificación breve (máximo 20 palabras) para tu recomendación.

Ejemplo de respuesta válida para ${termInfo.plazo}:
${termInfo.ejemplo}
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
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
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

    let jsonString = content;
    
    // Attempt to extract JSON from markdown code block first
    const markdownMatch = jsonString.match(/```json\s*([\s\S]*?)\s*```/s);
    if (markdownMatch && markdownMatch[1]) {
        jsonString = markdownMatch[1];
    } else {
        // If no markdown, find the first and last curly brace
        const firstBrace = jsonString.indexOf('{');
        const lastBrace = jsonString.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            jsonString = jsonString.substring(firstBrace, lastBrace + 1);
        }
    }

    let data;
    try {
      data = JSON.parse(jsonString);
    } catch (e) {
      console.error("Failed to parse JSON from AI response.", e.message);
      console.error("Original content from AI:", content);
      console.error("Attempted to parse:", jsonString);
      throw new Error("La respuesta de la IA no contiene un JSON válido o no se pudo extraer.");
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
