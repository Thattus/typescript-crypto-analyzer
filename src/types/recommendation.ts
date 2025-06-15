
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

export type AnalysisEnabled = {
    [key in Term]: Record<string, boolean>;
};
