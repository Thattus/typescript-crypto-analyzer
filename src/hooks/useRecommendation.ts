
import { useState, useEffect, useCallback, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface RecommendationItem {
    tendencia: string;
    recomendacion: string;
    justificacion: string;
    dia?: number;
    mes?: number;
    año?: number;
    error?: string;
}
export type RecommendationData = RecommendationItem[];

export interface TermRecommendation {
    data: RecommendationData | null;
    isLoading: boolean;
    isError: boolean;
}

export type Term = 'corto' | 'mediano' | 'largo';

// Validación de términos válidos
const isValidTerm = (term: string): term is Term => {
    return ['corto', 'mediano', 'largo'].includes(term);
};

// Validación de estructura de indicadores
const validateIndicators = (indicators: any, term: Term): boolean => {
    if (!indicators || typeof indicators !== 'object') return false;
    
    const requiredKeys = {
        corto: ['rsi', 'macd', 'movingAverages'],
        mediano: ['sentimientoNoticias', 'sentimientoSocial', 'whaleActivity'],
        largo: ['adopcion', 'desarrollo', 'tokenomics']
    };
    
    return requiredKeys[term].every(key => typeof indicators[key] === 'boolean');
};

// Validación de datos de recomendación
const validateRecommendationData = (data: any): data is RecommendationData => {
    if (!Array.isArray(data)) {
        console.error("Validation failed: Data is not an array.", data);
        return false;
    }
    if (data.length === 0) return true; // Empty array is valid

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

const initialAnalysisEnabled = {
    corto: { rsi: true, macd: true, movingAverages: true },
    mediano: { sentimientoNoticias: true, sentimientoSocial: true, whaleActivity: true },
    largo: { adopcion: true, desarrollo: true, tokenomics: true },
} as const;

const initialRecommendations = {
    corto: { data: null, isLoading: true, isError: false },
    mediano: { data: null, isLoading: false, isError: false },
    largo: { data: null, isLoading: false, isError: false },
} as const;

export const useRecommendation = () => {
    const [analysisEnabled, setAnalysisEnabled] = useState(initialAnalysisEnabled);
    const [recommendations, setRecommendations] = useState<{
        corto: TermRecommendation;
        mediano: TermRecommendation;
        largo: TermRecommendation;
    }>(initialRecommendations);

    // Memorizar función de mutación para evitar recreaciones innecesarias
    const aiRecommendationMutation = useMutation({
        mutationFn: async ({ term, indicators }: { term: string, indicators: any }) => {
            // Validaciones de entrada
            if (!isValidTerm(term)) {
                throw new Error(`Término inválido: ${term}`);
            }
            
            if (!validateIndicators(indicators, term)) {
                throw new Error(`Indicadores inválidos para el término: ${term}`);
            }

            console.log(`Solicitando recomendación para ${term} con indicadores:`, indicators);
            
            const { data, error } = await supabase.functions.invoke('get-ai-recommendation', {
                body: { term, indicators },
            });
            
            if (error) {
                console.error(`Error en función edge para ${term}:`, error);
                throw new Error(error.message || 'Error desconocido en la función');
            }

            // Validar estructura de respuesta
            if (!validateRecommendationData(data)) {
                console.error(`Datos de respuesta inválidos para ${term}:`, data);
                throw new Error('Formato de respuesta inválido del servidor');
            }

            console.log(`Recomendación recibida para ${term}:`, data);
            return data;
        },
        onMutate: (variables) => {
            console.log(`Iniciando análisis para ${variables.term}`);
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    ...prev[variables.term as Term], 
                    isLoading: true, 
                    isError: false 
                },
            }));
        },
        onSuccess: (data, variables) => {
            console.log(`Análisis completado exitosamente para ${variables.term}`);
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    data, 
                    isLoading: false, 
                    isError: false 
                },
            }));
        },
        onError: (error: Error, variables) => {
            console.error(`Error en análisis para ${variables.term}:`, error);
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    data: null, 
                    isLoading: false, 
                    isError: true 
                },
            }));
            
            // Mejorar mensaje de error según el tipo
            let errorMessage = `Error para ${variables.term} plazo`;
            if (error.message.includes('inválido')) {
                errorMessage += ': Datos de entrada inválidos';
            } else if (error.message.includes('servidor')) {
                errorMessage += ': Problema del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            toast.error(errorMessage);
        },
    });

    // Memorizar función de fetch para evitar recreaciones
    const fetchRecommendation = useCallback((term: string, indicators: any) => {
        if (!isValidTerm(term)) {
            console.error('Término inválido:', term);
            return;
        }
        
        if (!validateIndicators(indicators, term)) {
            console.error('Indicadores inválidos para', term, ':', indicators);
            return;
        }

        aiRecommendationMutation.mutate({ term, indicators });
    }, [aiRecommendationMutation]);

    // Cargar recomendación inicial solo una vez
    useEffect(() => {
        console.log('Cargando recomendación inicial para corto plazo');
        fetchRecommendation('corto', analysisEnabled.corto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Memorizar función de cambio de tab
    const handleTabChange = useCallback((value: string) => {
        if (!isValidTerm(value)) {
            console.error('Intento de cambiar a término inválido:', value);
            return;
        }

        const term = value as Term;
        const currentTermState = recommendations[term];
        
        console.log(`Cambiando a tab ${term}, estado actual:`, currentTermState);
        
        // Solo hacer petición si no hay datos y no está cargando
        if (!currentTermState.data && !currentTermState.isLoading && !currentTermState.isError) {
            console.log(`Cargando datos para ${term}`);
            fetchRecommendation(term, analysisEnabled[term]);
        }
    }, [recommendations, analysisEnabled, fetchRecommendation]);

    // Memorizar función de cambio de switch
    const handleSwitchChange = useCallback((term: string, indicator: string, checked: boolean) => {
        if (!isValidTerm(term)) {
            console.error('Término inválido en switch change:', term);
            return;
        }

        if (!indicator || typeof indicator !== 'string') {
            console.error('Indicador inválido:', indicator);
            return;
        }

        if (typeof checked !== 'boolean') {
            console.error('Valor checked inválido:', checked);
            return;
        }

        const termKey = term as Term;
        const currentIndicators = analysisEnabled[termKey];
        
        // Verificar que el indicador existe para este término
        if (!(indicator in currentIndicators)) {
            console.error(`Indicador ${indicator} no válido para término ${term}`);
            return;
        }

        console.log(`Cambiando ${indicator} a ${checked} para ${term}`);
        
        const updatedIndicators = { ...currentIndicators, [indicator]: checked };
        
        setAnalysisEnabled(prev => ({ 
            ...prev, 
            [termKey]: updatedIndicators 
        }));
        
        fetchRecommendation(termKey, updatedIndicators);
    }, [analysisEnabled, fetchRecommendation]);

    // Memorizar valores de retorno para evitar recreaciones innecesarias
    const returnValue = useMemo(() => ({
        recommendations,
        analysisEnabled,
        handleTabChange,
        handleSwitchChange
    }), [recommendations, analysisEnabled, handleTabChange, handleSwitchChange]);

    return returnValue;
};
