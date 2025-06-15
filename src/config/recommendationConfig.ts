
import { AnalysisEnabled, Term, TermRecommendation } from "@/types/recommendation";

export const initialAnalysisEnabled: AnalysisEnabled = {
    corto: { rsi: true, macd: true, movingAverages: true },
    mediano: { sentimientoNoticias: true, sentimientoSocial: true, whaleActivity: true },
    largo: { adopcion: true, desarrollo: true, tokenomics: true },
};

export const initialRecommendations: { [key in Term]: TermRecommendation } = {
    corto: { data: null, isLoading: true, isError: false },
    mediano: { data: null, isLoading: false, isError: false },
    largo: { data: null, isLoading: false, isError: false },
};
