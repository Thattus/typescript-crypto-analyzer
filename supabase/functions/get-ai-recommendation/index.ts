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
            plazo: "corto plazo, generando una recomendación para cada uno de los próximos 7 días",
            periodo: "dia",
            ejemplo: `[
                { "dia": 1, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Cruce de medias móviles." },
                { "dia": 2, "tendencia": "Lateral", "recomendacion": "MANTENER", "justificacion": "Volumen decreciente." },
                { "dia": 3, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "RSI sobre 50." },
                { "dia": 4, "tendencia": "Bajista", "recomendacion": "VENDER", "justificacion": "MACD cruzando hacia abajo." },
                { "dia": 5, "tendencia": "Lateral", "recomendacion": "MANTENER", "justificacion": "Bajo volumen de negociación." },
                { "dia": 6, "tendencia": "Alcista", "recomendacion": "COMPRA FUERTE", "justificacion": "Noticias positivas del mercado." },
                { "dia": 7, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Confirmación de tendencia alcista." }
            ]`
        },
        mediano: {
            plazo: "mediano plazo, generando una recomendación para cada uno de los próximos 3 meses",
            periodo: "mes",
            ejemplo: `[
                { "mes": 1, "tendencia": "Acumulación", "recomendacion": "MANTENER", "justificacion": "Esperando catalizadores." },
                { "mes": 2, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Resultados positivos." },
                { "mes": 3, "tendencia": "Alcista Fuerte", "recomendacion": "COMPRA FUERTE", "justificacion": "Aumento de sentimiento positivo." }
            ]`
        },
        largo: {
            plazo: "largo plazo, generando una recomendación para cada uno de los próximos 3 años",
            periodo: "año",
            ejemplo: `[
                { "año": 1, "tendencia": "Alcista estructural", "recomendacion": "COMPRA FUERTE", "justificacion": "Adopción institucional." },
                { "año": 2, "tendencia": "Alcista", "recomendacion": "MANTENER", "justificacion": "Crecimiento sostenido." },
                { "año": 3, "tendencia": "Consolidación", "recomendacion": "MANTENER", "justificacion": "Maduración del mercado." }
            ]`
        }
    };

    const termInfo = termMap[term] || termMap['corto'];

    return `Eres un analista experto en criptomonedas. Tu tarea es generar recomendaciones de trading para Ethereum (ETH) para un horizonte de ${termInfo.plazo}, enfocándote en los siguientes indicadores simulados: ${translatedIndicators}.

Para que la simulación sea realista, tus análisis deben ser variados y plausibles. Basa tu recomendación en una interpretación creíble de los indicadores seleccionados.

CRÍTICO: Tu respuesta DEBE ser ÚNICAMENTE un array JSON válido. NO incluyas texto adicional, explicaciones, comentarios o cualquier cosa fuera del array JSON. No uses bloques de código markdown. La respuesta debe empezar con '[' y terminar con ']'.

El array JSON debe contener objetos, y cada objeto debe tener exactamente estas cuatro claves:
1. "${termInfo.periodo}": Un número que representa el día, mes o año.
2. "tendencia": Un string breve describiendo la tendencia (ej: "Alcista", "Bajista", "Lateral").
3. "recomendacion": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
4. "justificacion": Un string con una justificación breve (máximo 20 palabras).

No incluyas ninguna otra clave como "analisis".

Ejemplo de respuesta válida para ${termInfo.plazo}:
${termInfo.ejemplo}

Genera la respuesta completa para todos los periodos solicitados (7 días, 3 meses, o 3 años). Responde SOLO con el array JSON.`;
}

function extractJSON(content: string): string {
    console.log("Attempting to extract JSON from:", content);
    
    content = content.trim();
    
    const strategies = [
        // Strategy 1: Already pure JSON (object or array)
        () => {
            if ((content.startsWith('{') && content.endsWith('}')) || (content.startsWith('[') && content.endsWith(']'))) {
                return content;
            }
            return null;
        },
        
        // Strategy 2: Extract from markdown code block
        () => {
            const markdownMatch = content.match(/```(?:json)?\s*([\[\{][\s\S]*?[\]\}])\s*```/s);
            if (markdownMatch && markdownMatch[1]) {
                return markdownMatch[1].trim();
            }
            return null;
        },
        
        // Strategy 3: Find JSON object or array between brackets/braces (greedy)
        () => {
            const match = content.match(/[\[\{][\s\S]*[\]\}]/s);
            if (match && match[0]) {
                return match[0].trim();
            }
            return null;
        },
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
        const data = [{
            recommendation: "SIN DATOS",
            tendencia: "N/A",
            justificacion: "Seleccione al menos un indicador."
        }]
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
        model: 'anthropic/claude-3-opus-20240229',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.3, // Lower temperature for more consistent JSON output
        max_tokens: 1500, // Increased tokens to allow for larger arrays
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
        
        const data = [{
            tendencia: "Sin datos",
            recomendacion: "MANTENER",
            justificacion: "No se pudo procesar la respuesta de la IA"
        }];
        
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
        
        const data = [{
            tendencia: "Sin datos",
            recomendacion: "MANTENER",
            justificacion: "Respuesta inválida de la IA"
        }];
        
        return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    // Validate the response structure
    if (!Array.isArray(data)) {
        console.error("La respuesta de la IA no es un array:", data);
        throw new Error("La respuesta de la IA no es un array.");
    }
    
    const periodKey = term === 'corto' ? 'dia' : term === 'mediano' ? 'mes' : 'año';
    const requiredFields = [periodKey, 'tendencia', 'recomendacion', 'justificacion'];

    const validatedData = data.map((item: any) => {
        const validatedItem: any = { ...item };
        const missingFields = requiredFields.filter(field => !item[field]);
        if (missingFields.length > 0) {
            console.warn(`Faltan campos en el item: ${missingFields.join(', ')}`, item);
            if (validatedItem[periodKey] === undefined) validatedItem[periodKey] = 0;
            if (!validatedItem.tendencia) validatedItem.tendencia = "Sin datos";
            if (!validatedItem.recomendacion) validatedItem.recomendacion = "MANTENER";
            if (!validatedItem.justificacion) validatedItem.justificacion = "Datos insuficientes";
        }
        return validatedItem;
    });
    
    console.log("Returning successful response:", validatedData);
    
    return new Response(
      JSON.stringify(validatedData),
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
