
import { Skeleton } from "@/components/ui/skeleton";
import { TermRecommendation } from "@/hooks/useRecommendation";

const getRecColor = (recommendation?: string) => {
    if (!recommendation) return 'text-muted-foreground';
    if (recommendation.includes('FUERTE')) return 'text-green-700 dark:text-green-300';
    if (recommendation.includes('COMPRAR')) return 'text-green-600 dark:text-green-400';
    if (recommendation.includes('VENDER')) return 'text-red-600 dark:text-red-400';
    if (recommendation.includes('VENTA')) return 'text-red-700 dark:text-red-300';
    if (recommendation.includes('MANTENER')) return 'text-yellow-500 dark:text-yellow-400';
    return 'text-muted-foreground';
};

interface AnalysisDisplayProps {
    recommendation: TermRecommendation;
}

const AnalysisDisplay = ({ recommendation }: AnalysisDisplayProps) => {
    const { data, isLoading, isError } = recommendation;

    if (isLoading) {
        return (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-32" />
              </div>
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t">
                <Skeleton className="h-7 w-36" />
                <Skeleton className="h-8 w-2/5" />
              </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="text-center">
                <p className="text-lg font-bold text-destructive">Error al generar análisis</p>
                <p className="text-xs text-muted-foreground mt-1">
                    No se pudo obtener la recomendación. Inténtalo de nuevo.
                </p>
            </div>
        )
    }

    if (!data) return null;

    const color = getRecColor(data.recomendacion);
    return (
        <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
                <span className="font-semibold text-muted-foreground">Tendencia:</span>
                <span className="font-bold">{data.tendencia || 'N/A'}</span>
            </div>
            <div>
                <p className="font-semibold text-muted-foreground mb-1">Análisis:</p>
                <p className="text-foreground/90">{data.analisis || '...'}</p>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t">
                 <p className={`text-xl font-bold ${color}`}>{data.recomendacion || 'SIN DATOS'}</p>
                 <p className="text-xs text-muted-foreground text-right max-w-[60%]">{data.justificacion || '...'}</p>
            </div>
        </div>
    )
};

export default AnalysisDisplay;
