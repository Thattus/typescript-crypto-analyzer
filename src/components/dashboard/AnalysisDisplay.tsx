
import { Skeleton } from "@/components/ui/skeleton";
import { TermRecommendation, RecommendationItem } from "@/hooks/useRecommendation";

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

    if (!data || !Array.isArray(data) || data.length === 0) {
        return (
            <div className="text-center">
                <p className="text-lg font-bold text-muted-foreground">Sin datos</p>
                <p className="text-xs text-muted-foreground mt-1">
                    No hay información disponible.
                </p>
            </div>
        );
    }
    
    const getPeriodKeyAndLabel = (item: RecommendationItem): [string, string | number] => {
        if (item.dia !== undefined) return [`Día ${item.dia}`, item.dia];
        if (item.mes !== undefined) return [`Mes ${item.mes}`, item.mes];
        if (item.año !== undefined) return [`Año ${item.año}`, item.año];
        return ['Período', 'N/A'];
    }

    return (
        <div className="space-y-3" role="region" aria-label="Análisis de recomendación">
            {data.map((item, index) => {
                if (item.error) {
                    return (
                        <div key={`${index}-error`} className="p-3 border rounded-lg space-y-2 text-sm bg-destructive/10 border-destructive/50 shadow-sm">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-base text-destructive">Error de Análisis</span>
                            </div>
                            <p className="text-sm text-destructive-foreground">{sanitizeText(item.justificacion)}</p>
                            <p className="text-xs text-muted-foreground mt-1 italic">{item.error}</p>
                        </div>
                    );
                }

                const [label, key] = getPeriodKeyAndLabel(item);
                const color = getRecColor(item.recomendacion);
                
                const tendencia = sanitizeText(item.tendencia);
                const recomendacion = sanitizeText(item.recomendacion);
                const justificacion = sanitizeText(item.justificacion);
                
                return (
                    <div key={`${key}-${index}`} className="p-3 border rounded-lg space-y-2 text-sm bg-background/50 shadow-sm">
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-base">{label}</span>
                            <span className="font-semibold text-muted-foreground" title={tendencia}>{tendencia}</span>
                        </div>
                        <div className="flex justify-between items-baseline pt-2 border-t mt-2">
                             <p className={`text-lg font-bold ${color}`} title={recomendacion}>
                                {recomendacion}
                             </p>
                             <p className="text-xs text-muted-foreground text-right max-w-[60%]" title={justificacion}>
                                {justificacion}
                             </p>
                        </div>
                    </div>
                )
            })}
        </div>
    );
};

export default AnalysisDisplay;
