
import { Skeleton } from "@/components/ui/skeleton";
import { TermRecommendation } from "@/hooks/useRecommendation";

// Función optimizada para determinar el color de la recomendación
const getRecColor = (recommendation?: string): string => {
    if (!recommendation || typeof recommendation !== 'string') {
        return 'text-muted-foreground';
    }
    
    const upperRec = recommendation.toUpperCase();
    
    // Usar Map para mejor rendimiento en lugar de múltiples includes
    const colorMap = new Map([
        ['FUERTE', 'text-green-700 dark:text-green-300'],
        ['COMPRAR', 'text-green-600 dark:text-green-400'],
        ['VENDER', 'text-red-600 dark:text-red-400'],
        ['VENTA', 'text-red-700 dark:text-red-300'],
        ['MANTENER', 'text-yellow-500 dark:text-yellow-400'],
    ]);
    
    for (const [keyword, color] of colorMap) {
        if (upperRec.includes(keyword)) {
            return color;
        }
    }
    
    return 'text-muted-foreground';
};

// Función para validar y limpiar texto
const sanitizeText = (text?: string): string => {
    if (!text || typeof text !== 'string') {
        return 'N/A';
    }
    return text.trim() || 'N/A';
};

interface AnalysisDisplayProps {
    recommendation: TermRecommendation;
}

const AnalysisDisplay = ({ recommendation }: AnalysisDisplayProps) => {
    // Validación de props
    if (!recommendation || typeof recommendation !== 'object') {
        console.error('AnalysisDisplay: prop recommendation inválida');
        return (
            <div className="text-center">
                <p className="text-lg font-bold text-destructive">Error en datos</p>
                <p className="text-xs text-muted-foreground mt-1">
                    Datos de recomendación inválidos
                </p>
            </div>
        );
    }

    const { data, isLoading, isError } = recommendation;

    if (isLoading) {
        return (
            <div className="space-y-4" role="status" aria-label="Cargando análisis">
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
            <div className="text-center" role="alert">
                <p className="text-lg font-bold text-destructive">Error al generar análisis</p>
                <p className="text-xs text-muted-foreground mt-1">
                    No se pudo obtener la recomendación. Inténtalo de nuevo.
                </p>
            </div>
        );
    }

    // Validación adicional de datos
    if (!data || typeof data !== 'object') {
        console.warn('AnalysisDisplay: datos de recomendación nulos o inválidos');
        return (
            <div className="text-center">
                <p className="text-lg font-bold text-muted-foreground">Sin datos</p>
                <p className="text-xs text-muted-foreground mt-1">
                    No hay información disponible
                </p>
            </div>
        );
    }

    // Sanitizar y validar campos de datos
    const tendencia = sanitizeText(data.tendencia);
    const analisis = sanitizeText(data.analisis);
    const recomendacion = sanitizeText(data.recomendacion);
    const justificacion = sanitizeText(data.justificacion);
    
    const color = getRecColor(recomendacion);

    return (
        <div className="space-y-3 text-sm" role="region" aria-label="Análisis de recomendación">
            <div className="flex justify-between items-center">
                <span className="font-semibold text-muted-foreground">Tendencia:</span>
                <span className="font-bold" title={tendencia}>{tendencia}</span>
            </div>
            <div>
                <p className="font-semibold text-muted-foreground mb-1">Análisis:</p>
                <p className="text-foreground/90" title={analisis}>{analisis}</p>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t">
                 <p className={`text-xl font-bold ${color}`} title={recomendacion}>
                    {recomendacion}
                 </p>
                 <p className="text-xs text-muted-foreground text-right max-w-[60%]" title={justificacion}>
                    {justificacion}
                 </p>
            </div>
        </div>
    );
};

export default AnalysisDisplay;
