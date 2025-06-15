
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Term, TermRecommendation, RecommendationData } from "@/types/recommendation";
import { isValidTerm, validateIndicators, validateRecommendationData } from "@/utils/recommendationValidators";

type RecommendationsState = {
    [key in Term]: TermRecommendation;
};

type UseRecommendationMutationProps = {
    setRecommendations: React.Dispatch<React.SetStateAction<RecommendationsState>>;
};

export const useRecommendationMutation = ({ setRecommendations }: UseRecommendationMutationProps) => {
    return useMutation<RecommendationData, Error, { term: string; indicators: Record<string, boolean>; asset: "ETH" | "BTC" }>({
        mutationFn: async ({ term, indicators, asset }) => {
            if (!isValidTerm(term)) {
                throw new Error(`Término inválido: ${term}`);
            }
            if (!validateIndicators(indicators, term)) {
                throw new Error(`Indicadores inválidos para el término: ${term}`);
            }

            const { data, error } = await supabase.functions.invoke('get-ai-recommendation', {
                body: { term, indicators, asset }, // pasamos asset
            });
            
            if (error) {
                throw new Error(error.message || 'Error desconocido en la función');
            }

            if (!validateRecommendationData(data)) {
                throw new Error('Formato de respuesta inválido del servidor');
            }

            return data;
        },
        onMutate: (variables) => {
            if (!isValidTerm(variables.term)) return;
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    ...prev[variables.term], 
                    isLoading: true, 
                    isError: false 
                },
            }));
        },
        onSuccess: (data, variables) => {
            if (!isValidTerm(variables.term)) return;
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    data, 
                    isLoading: false, 
                    isError: false 
                },
            }));
        },
        onError: (error, variables) => {
            if (!isValidTerm(variables.term)) return;
            setRecommendations(prev => ({
                ...prev,
                [variables.term]: { 
                    data: null, 
                    isLoading: false, 
                    isError: true 
                },
            }));
            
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
};
