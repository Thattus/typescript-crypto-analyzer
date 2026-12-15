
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
        volumeAnalysis: "Análisis de Volumen en Tiempo Real",
        marketDepth: "Profundidad de Mercado",
        orderBook: "Libro de Ordenes",
        priceAction: "Análisis de Acción de Precio"
    };

    const translatedIndicators = enabledIndicators.map(i => indicatorMap[i] || i).join(', ');

    const currentYear = new Date().getFullYear();

    const termMap: Record<string, any> = {
        corto: {
            plazo: "corto plazo (próximos 5 minutos)",
            periodo: "dia",
            ejemplo: `[
                { "dia": 1, "tendencia": "Alcista", "recomendacion": "COMPRAR", "justificacion": "Análisis basado en acción de precio y volumen en tiempo real." }
            ]`
        },
        mediano: {
            plazo: "mediano plazo (horizonte de 30 días)",
            periodo: "mes",
            ejemplo: `[
                { "mes": 1, "tendencia": "Acumulación", "recomendacion": "MANTENER", "justificacion": "Análisis de sentimiento para los próximos 30 días." }
            ]`
        },
        largo: {
            plazo: `largo plazo (horizonte de 365 días)`,
            periodo: "año",
            ejemplo: `[
                { "año": ${currentYear}, "tendencia": "Alcista estructural", "recomendacion": "COMPRA FUERTE", "justificacion": "Análisis fundamental para el próximo año." }
            ]`
        }
    };

    const assetName = asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";
    const termInfo = termMap[term] || termMap['corto'];

    const largoInstruccion = term === 'largo'
        ? `El objeto en el array debe tener el campo "año" con el valor ${currentYear}.`
        : "";

    return `Eres un analista experto en criptomonedas. Tu tarea es generar un análisis de trading para ${assetName} para un horizonte de ${termInfo.plazo}, enfocándote en los siguientes indicadores simulados: ${translatedIndicators}.

Para que la simulación sea realista, tu análisis debe ser plausible y basado en una interpretación creíble de los indicadores seleccionados.

IMPORTANTE: Tu respuesta DEBE ser ÚNICAMENTE un array JSON válido que contenga **un solo objeto**, sin texto adicional, explicaciones, comentarios o texto fuera del JSON. No uses bloques de código markdown ni texto antes o después del JSON.

El array JSON debe contener un único objeto con estas cuatro claves:
1. "${termInfo.periodo}": Un número. Para el campo "${termInfo.periodo}", usa el valor 1 si el periodo es 'dia' o 'mes', y ${currentYear} si es 'año'.
2. "tendencia": Un string breve describiendo la tendencia (ej: "Alcista", "Bajista", "Lateral").
3. "recomendacion": Un string que debe ser uno de los siguientes valores exactos: 'COMPRA FUERTE', 'COMPRAR', 'MANTENER', 'VENDER', 'VENTA FUERTE'.
4. "justificacion": Un string con una justificación breve (máximo 20 palabras) que refleje el análisis para el horizonte de tiempo especificado.

${largoInstruccion}

Ejemplo de respuesta válida para ${termInfo.plazo}:
${termInfo.ejemplo}

Tu respuesta DEBE contener solo **1 objeto** en el array.

Responde SOLO con el JSON array, sin texto adicional.`;
}

