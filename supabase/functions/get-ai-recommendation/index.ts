
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { constructPrompt } from "./prompt.ts"
import { extractJSON } from "./json-extractor.ts"
import { getAiRecommendation } from "./openrouter-client.ts"

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "undefined") {
    console.error("FATAL: OPENROUTER_API_KEY is missing! Make sure the secret is configured in Supabase Edge Function secrets.");
}

function createErrorResponse(message: string, status: number, details?: object) {
    return new Response(JSON.stringify({ error: message, ...details }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

function createJsonResponse(data: any, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

function validateAndSanitizeData(data: any[], term: string) {
    const periodKey = term === 'corto' ? 'dia' : term === 'mediano' ? 'mes' : 'año';
    const requiredFields = [periodKey, 'tendencia', 'recomendacion', 'justificacion'];

    return data.map((item: any) => {
      const validatedItem: any = { ...item };
      const missingFields = requiredFields.filter(field => !item[field]);
      if (missingFields.length > 0) {
        if (validatedItem[periodKey] === undefined) validatedItem[periodKey] = 0;
        if (!validatedItem.tendencia) validatedItem.tendencia = "Sin datos";
        if (!validatedItem.recomendacion) validatedItem.recomendacion = "MANTENER";
        if (!validatedItem.justificacion) validatedItem.justificacion = "Datos insuficientes";
      }
      return validatedItem;
    });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { term, indicators, asset } = await req.json();

    if (!term || !indicators || !asset) {
      console.error("Missing parameters:", { term, indicators, asset });
      return createErrorResponse("Faltan los parámetros 'term', 'indicators' y/o 'asset'", 400, { details: { term, indicators, asset } });
    }

    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "undefined") {
      return createErrorResponse("No se encuentra la API KEY de OpenRouter configurada en los secretos.", 500);
    }

    // pasamos el asset dinámico al prompt
    const prompt = constructPrompt(term, indicators, asset);

    if (prompt === "No indicators selected.") {
      const data = [{
        [term === 'corto' ? 'dia' : term === 'mediano' ? 'mes' : 'año']: 1,
        recommendation: "SIN DATOS",
        tendencia: "N/A",
        justificacion: "Seleccione al menos un indicador."
      }];
      return createJsonResponse(data);
    }
    
    const content = await getAiRecommendation(prompt, OPENROUTER_API_KEY);
    
    const jsonString = extractJSON(content);
    let data = JSON.parse(jsonString);

    if (!Array.isArray(data)) {
      return createErrorResponse("La respuesta de la IA no es un array.", 502, { responseType: typeof data, data, rawJson: jsonString });
    }

    const validatedData = validateAndSanitizeData(data, term);
    return createJsonResponse(validatedData);

  } catch (error) {
    if (error.message.includes("JSON")) {
        return createJsonResponse([{
            tendencia: "Sin datos",
            recomendacion: "MANTENER",
            justificacion: "No se pudo procesar la respuesta de la IA.",
            error: error.message
        }]);
    }
    return createErrorResponse("Error interno del servidor", 500, {
        details: error.message ?? String(error),
        stack: error?.stack ?? "",
    });
  }
})
