
export function constructPrompt(term: string, indicators: Record<string, boolean>, asset: "ETH" | "BTC" = "ETH"): string {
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

    const currentYear = new Date().getFullYear();

    const termMap: Record<string, any> = {
        corto: {
            plazo: "corto plazo, generando una recomendación para cada uno de los próximos 7 días",
            periodo: "dia",
            ejemplo: `[
                { "dia": 1, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Cruce de medias móviles." },
                { "dia": 2, "tendencia": "Lateral", "recomendacion": "MANTENER", "justificacion": "Volumen decreciente." }
            ]`
        },
        mediano: {
            plazo: "mediano plazo, generando una recomendación para cada uno de los próximos 3 meses",
            periodo: "mes",
            ejemplo: `[
                { "mes": 1, "tendencia": "Acumulación", "recomendacion": "MANTENER", "justificacion": "Esperando catalizadores." },
                { "mes": 2, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Resultados positivos." }
            ]`
        },
        largo: {
            plazo: `largo plazo, generando una recomendación para cada uno de los próximos 3 años (comenzando desde el año actual, que es ${currentYear})`,
            periodo: "año",
            ejemplo: `[
                { "año": ${currentYear}, "tendencia": "Alcista estructural", "recomendacion": "COMPRA FUERTE", "justificacion": "Adopción institucional." },
                { "año": ${currentYear + 1}, "tendencia": "Alcista", "recomendacion": "MANTENER", "justificacion": "Crecimiento sostenido." }
            ]`
        }
    };

    const assetName = asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";
    const termInfo = termMap[term] || termMap['corto'];

    // Solo para 'largo', incluir instrucción explícita del año inicial
    const largoInstruccion = term === 'largo'
        ? `El primer objeto debe tener el campo "año" igual a ${currentYear}, el segundo objeto igual a ${currentYear + 1}, el tercero igual a ${currentYear + 2}.`
        : "";

    return `Eres un analista experto en criptomonedas. Tu tarea es generar un análisis de trading para ${assetName} para un horizonte de ${termInfo.plazo}, enfocándote en los siguientes indicadores simulados: ${translatedIndicators}.

Para que la simulación sea realista, tus análisis deben ser variados y plausibles. Basa tu recomendación en una interpretación creíble de los indicadores seleccionados.

IMPORTANTE: Tu respuesta DEBE ser ÚNICAMENTE un array JSON válido, sin texto adicional, explicaciones, comentarios o texto fuera del JSON. No uses bloques de código markdown ni texto antes o después del JSON.

El array JSON debe contener objetos con estas cuatro claves:
1. "${termInfo.periodo}": Un número que representa el día, mes o año.
2. "tendencia": Un string breve describiendo la tendencia (ej: "Alcista", "Bajista", "Lateral").
3. "recomendacion": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
4. "justificacion": Un string con una justificación breve (máximo 20 palabras).

${largoInstruccion}

Ejemplo de respuesta válida para ${termInfo.plazo}:
${termInfo.ejemplo}

Tu respuesta NO debe tener más de **3 objetos** en el array en ningún caso. Si hay que recortar entonces muestra solo los 3 primeros períodos.

Responde SOLO con el JSON array, sin texto adicional.`;
}
