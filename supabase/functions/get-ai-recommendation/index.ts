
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

IMPORTANTE: Tu respuesta DEBE ser ÚNICAMENTE un objeto JSON válido, sin texto adicional, explicaciones, comentarios o texto fuera del JSON. No uses bloques de código markdown ni texto antes o después del JSON.

El objeto JSON debe tener exactamente estas cuatro claves:
1. "tendencia": Un string breve describiendo la tendencia actual (ej: "Alcista", "Bajista", "Lateral", "Acumulación").
2. "analisis": Un string con un análisis conciso (máximo 25 palabras) basado en los indicadores.
3. "recomendacion": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
4. "justificacion": Un string con una justificación breve (máximo 20 palabras) para tu recomendación.

Ejemplo de respuesta válida para ${termInfo.plazo}:
${termInfo.ejemplo}

Responde SOLO con el JSON, sin texto adicional.`;
}

function extractJSON(content: string): string {
    console.log("Attempting to extract JSON from:", content);
    
    // Remove any leading/trailing whitespace
    content = content.trim();
    
    // Try multiple extraction strategies
    const strategies = [
        // Strategy 1: Already pure JSON
        () => {
            if (content.startsWith('{') && content.endsWith('}')) {
                return content;
            }
            return null;
        },
        
        // Strategy 2: Extract from markdown code block
        () => {
            const markdownMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/s);
            if (markdownMatch && markdownMatch[1]) {
                return markdownMatch[1].trim();
            }
            return null;
        },
        
        // Strategy 3: Find JSON object between curly braces (greedy)
        () => {
            const match = content.match(/\{[\s\S]*\}/s);
            if (match && match[0]) {
                return match[0].trim();
            }
            return null;
        },
        
        // Strategy 4: Find JSON object by counting braces
        () => {
            const firstBrace = content.indexOf('{');
            if (firstBrace === -1) return null;
            
            let braceCount = 0;
            let inString = false;
            let escapeNext = false;
            
            for (let i = firstBrace; i < content.length; i++) {
                const char = content[i];
                
                if (escapeNext) {
                    escapeNext = false;
                    continue;
                }
                
                if (char === '\\') {
                    escapeNext = true;
                    continue;
                }
                
                if (char === '"' && !escapeNext) {
                    inString = !inString;
                    continue;
                }
                
                if (!inString) {
                    if (char === '{') {
                        braceCount++;
                    } else if (char === '}') {
                        braceCount--;
                        if (braceCount === 0) {
                            return content.substring(firstBrace, i + 1).trim();
                        }
                    }
                }
            }
            return null;
        }
    ];
    
    // Try each strategy
    for (let i = 0; i < strategies.length; i++) {
        try {
            const result = strategies[i]();
            if (result) {
                console.log(`Strategy ${i + 1} succeeded, extracted:`, result);
                // Test if it's valid JSON
                JSON.parse(result);
                return result;
            }
        } catch (e) {
            console.log(`Strategy ${i + 1} failed:`, e.message);
            continue;
        }
    }
    
    throw new Error("No se pudo extraer un JSON válido de la respuesta");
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

    console.log("Calling OpenRouter API with prompt length:", prompt.length);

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
        temperature: 0.3, // Lower temperature for more consistent JSON output
        max_tokens: 500, // Limit tokens to encourage concise responses
      }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("OpenRouter API Error:", errorBody);
        throw new Error(`La solicitud a OpenRouter falló con estado ${response.status}: ${errorBody}`)
    }

    const aiResponse = await response.json();
    console.log("OpenRouter API response status:", response.status);
    console.log("AI response structure:", JSON.stringify(aiResponse, null, 2));
    
    if (!aiResponse.choices || !aiResponse.choices[0] || !aiResponse.choices[0].message) {
        console.error("Invalid AI response structure:", aiResponse);
        throw new Error("La respuesta de la IA tiene una estructura inválida");
    }
    
    const content = aiResponse.choices[0].message.content;
    console.log("Raw AI response content:", content);

    if (!content || typeof content !== 'string') {
        console.error("AI response content is empty or invalid:", content);
        throw new Error("La respuesta de la IA está vacía o es inválida");
    }

    // Extract and parse JSON
    let jsonString;
    try {
        jsonString = extractJSON(content);
    } catch (extractError) {
        console.error("JSON extraction failed:", extractError.message);
        console.error("Original content:", content);
        
        // Fallback: return a default response instead of failing
        const data = {
            tendencia: "Sin datos",
            analisis: "No se pudo procesar la respuesta de la IA",
            recomendacion: "MANTENER",
            justificacion: "Error en el procesamiento"
        };
        
        return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    let data;
    try {
        data = JSON.parse(jsonString);
        console.log("Successfully parsed JSON:", data);
    } catch (parseError) {
        console.error("JSON parsing failed:", parseError.message);
        console.error("Attempted to parse:", jsonString);
        
        // Fallback: return a default response instead of failing
        const data = {
            tendencia: "Sin datos",
            analisis: "Error al procesar la respuesta",
            recomendacion: "MANTENER",
            justificacion: "Respuesta inválida de la IA"
        };
        
        return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    // Validate the response structure
    const requiredFields = ['tendencia', 'analisis', 'recomendacion', 'justificacion'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
        console.error("Missing required fields:", missingFields);
        console.error("Received data:", data);
        
        // Fill missing fields with defaults
        if (!data.tendencia) data.tendencia = "Sin datos";
        if (!data.analisis) data.analisis = "Análisis no disponible";
        if (!data.recomendacion) data.recomendacion = "MANTENER";
        if (!data.justificacion) data.justificacion = "Datos insuficientes";
    }
    
    console.log("Returning successful response:", data);
    
    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    console.error("Function Error:", error);
    console.error("Error stack:", error.stack);
    
    // Return a more informative error response
    const errorResponse = {
        error: "Error interno del servidor",
        details: error.message,
        timestamp: new Date().toISOString()
    };
    
    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
