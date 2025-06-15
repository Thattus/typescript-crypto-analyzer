
import { useState, useEffect, useCallback, useMemo } from "react";
import { useRecommendationMutation } from './useRecommendationMutation';
import { initialAnalysisEnabled, initialRecommendations } from '@/config/recommendationConfig';
import { isValidTerm, validateIndicators } from "@/utils/recommendationValidators";
import { Term, AnalysisEnabled } from "@/types/recommendation";

export const useRecommendation = (asset: "ETH" | "BTC") => {
    const [analysisEnabled, setAnalysisEnabled] = useState<AnalysisEnabled>(initialAnalysisEnabled);
    const [recommendations, setRecommendations] = useState(initialRecommendations);

    const aiRecommendationMutation = useRecommendationMutation({ setRecommendations });

    const fetchRecommendation = useCallback((term: string, indicators: Record<string, boolean>) => {
        if (!isValidTerm(term)) {
            console.error('Término inválido:', term);
            return;
        }
        
        if (!validateIndicators(indicators, term)) {
            console.error('Indicadores inválidos para', term, ':', indicators);
            return;
        }

        aiRecommendationMutation.mutate({ term, indicators, asset }); // pasamos asset
    }, [aiRecommendationMutation, asset]);

    useEffect(() => {
        fetchRecommendation('corto', analysisEnabled.corto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [asset]);

    const handleTabChange = useCallback((value: string) => {
        if (!isValidTerm(value)) {
            console.error('Intento de cambiar a término inválido:', value);
            return;
        }

        const term = value as Term;
        const currentTermState = recommendations[term];
        
        if (!currentTermState.data && !currentTermState.isLoading && !currentTermState.isError) {
            fetchRecommendation(term, analysisEnabled[term]);
        }
    }, [recommendations, analysisEnabled, fetchRecommendation]);

    const handleSwitchChange = useCallback((term: string, indicator: string, checked: boolean) => {
        if (!isValidTerm(term)) {
            console.error('Término inválido en switch change:', term);
            return;
        }

        const termKey = term as Term;
        const currentIndicators = analysisEnabled[termKey];

        if (!(indicator in currentIndicators)) {
            console.error(`Indicador ${indicator} no válido para término ${term}`);
            return;
        }

        const updatedIndicators = { ...currentIndicators, [indicator]: checked };
        
        setAnalysisEnabled(prev => ({ 
            ...prev, 
            [termKey]: updatedIndicators 
        }));
        
        fetchRecommendation(termKey, updatedIndicators);
    }, [analysisEnabled, fetchRecommendation]);

    return useMemo(() => ({
        recommendations,
        analysisEnabled,
        handleTabChange,
        handleSwitchChange
    }), [recommendations, analysisEnabled, handleTabChange, handleSwitchChange]);
};
