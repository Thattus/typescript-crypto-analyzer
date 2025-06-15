export function extractJSON(content: string): string {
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
            let result = strategies[i]();
            if (result) {
                console.log(`Strategy ${i + 1} succeeded, extracted:`, result);
                // Test if it's valid JSON
                try {
                    return JSON.stringify(JSON.parse(result));
                } catch (e) {
                    // Intentar limpiar coma final antes de cerrar array u objeto
                    result = result.replace(/,\s*([\]\}])/g, '$1');
                    return JSON.stringify(JSON.parse(result));
                }
            }
        } catch (e) {
            console.log(`Strategy ${i + 1} failed:`, e.message);
            continue;
        }
    }
    
    throw new Error("No se pudo extraer un JSON válido de la respuesta");
}
