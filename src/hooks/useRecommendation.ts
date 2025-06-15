
import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RecommendationData {
  tendencia: string;
  analisis: string;
  recomendacion: string;
  justificacion: string;
}

export interface TermRecommendation {
    data: RecommendationData | null;
    isLoading: boolean;
    isError: boolean;
}

export type Term = 'corto' | 'mediano' | 'largo';

const initialAnalysisEnabled = {
    corto: { rsi: true, macd: true, movingAverages: true },
    mediano: { sentimientoNoticias: true, sentimientoSocial: true, whaleActivity: true },
    largo: { adopcion: true, desarrollo: true, tokenomics: true },
};

const initialRecommendations = {
    corto: { data: null, isLoading: true, isError: false },
    mediano: { data: null, isLoading: false, isError: false },
    largo: { data: null, isLoading: false, isError: false },
};

export const useRecommendation = () => {
    const [analysisEnabled, setAnalysisEnabled] = useState(initialAnalysisEnabled);

    const [recommendations, setRecommendations] = useState<{
        corto: TermRecommendation;
        mediano: TermRecommendation;
        largo: TermRecommendation;
    }>(initialRecommendations);

    const aiRecommendationMutation = useMutation({
        mutationFn: async ({ term, indicators }: { term: string, indicators: any }) => {
            const { data, error } = await supabase.functions.invoke('get-ai-recommendation', {
                body: { term, indicators },
            });
            if (error) throw new Error(error.message);
            return data;
        },
        onMutate: (variables) => {
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { ...prev[variables.term as Term], isLoading: true, isError: false },
            }));
        },
        onSuccess: (data, variables) => {
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { data, isLoading: false, isError: false },
            }));
        },
        onError: (error: Error, variables) => {
            console.error(`Error fetching recommendation for ${variables.term}:`, error);
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { data: null, isLoading: false, isError: true },
            }));
            toast.error(`Error para ${variables.term} plazo: ${error.message}`);
        },
    });

    const fetchRecommendation = useCallback((term: string, indicators: any) => {
        aiRecommendationMutation.mutate({ term, indicators });
    }, [aiRecommendationMutation]);

    useEffect(() => {
        fetchRecommendation('corto', analysisEnabled.corto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleTabChange = (value: string) => {
        const term = value as Term;
        const currentTermState = recommendations[term];
        if (!currentTermState.data && !currentTermState.isLoading && !currentTermState.isError) {
            fetchRecommendation(term, analysisEnabled[term]);
        }
    };

    const handleSwitchChange = (term: string, indicator: string, checked: boolean) => {
        const termKey = term as Term;
        const updatedIndicators = { ...analysisEnabled[termKey], [indicator]: checked };
        setAnalysisEnabled(prev => ({ ...prev, [termKey]: updatedIndicators }));
        fetchRecommendation(termKey, updatedIndicators);
    };

    return { recommendations, analysisEnabled, handleTabChange, handleSwitchChange };
};
