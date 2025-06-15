
import { Term, RecommendationData } from "@/types/recommendation";

export const isValidTerm = (term: string): term is Term => {
    return ['corto', 'mediano', 'largo'].includes(term);
};

export const validateIndicators = (indicators: any, term: Term): boolean => {
    if (!indicators || typeof indicators !== 'object') return false;
    
    const requiredKeys: Record<Term, string[]> = {
        corto: ['rsi', 'macd', 'movingAverages'],
        mediano: ['sentimientoNoticias', 'sentimientoSocial', 'whaleActivity'],
        largo: ['adopcion', 'desarrollo', 'tokenomics']
    };
    
    return requiredKeys[term].every(key => typeof indicators[key] === 'boolean');
};

export const validateRecommendationData = (data: any): data is RecommendationData => {
    if (!Array.isArray(data)) {
        console.error("Validation failed: Data is not an array.", data);
        return false;
    }
    if (data.length === 0) return true;

    return data.every(item => 
        item && (
            item.error ||
            (
                typeof item.tendencia === 'string' &&
                typeof item.recomendacion === 'string' &&
                typeof item.justificacion === 'string' &&
                (item.dia !== undefined || item.mes !== undefined || item.año !== undefined)
            )
        )
    );
};
