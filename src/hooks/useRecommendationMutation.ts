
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
    return useMutation<RecommendationData, Error, { term: string; indicators: Record<string, boolean> }>({
        mutationFn: async ({ term, indicators }) => {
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

            if (!validateRecommendationData(data)) {
                console.error(`Datos de respuesta inválidos para ${term}:`, data);
                throw new Error('Formato de respuesta inválido del servidor');
            }

            console.log(`Recomendación recibida para ${term}:`, data);
            return data;
        },
        onMutate: (variables) => {
            if (!isValidTerm(variables.term)) return;
            console.log(`Iniciando análisis para ${variables.term}`);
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
        onError: (error, variables) => {
            if (!isValidTerm(variables.term)) return;
            console.error(`Error en análisis para ${variables.term}:`, error);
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
