
import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface RecommendationData {
  tendencia: string;
  analisis: string;
  recomendacion: string;
  justificacion: string;
}

interface TermRecommendation {
    data: RecommendationData | null;
    isLoading: boolean;
    isError: boolean;
}

const RecommendationCard = () => {
    const [analysisEnabled, setAnalysisEnabled] = useState({
        corto: { rsi: true, macd: true, movingAverages: true },
        mediano: { sentimientoNoticias: true, sentimientoSocial: true, whaleActivity: true },
        largo: { adopcion: true, desarrollo: true, tokenomics: true },
    });

    const [recommendations, setRecommendations] = useState<{
        corto: TermRecommendation;
        mediano: TermRecommendation;
        largo: TermRecommendation;
    }>({
        corto: { data: null, isLoading: true, isError: false },
        mediano: { data: null, isLoading: false, isError: false },
        largo: { data: null, isLoading: false, isError: false },
    });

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
                [variables.term]: { ...prev[variables.term], isLoading: true, isError: false },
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
    }, []);

    const handleTabChange = (value: string) => {
        const term = value as keyof typeof recommendations;
        const currentTermState = recommendations[term];
        if (!currentTermState.data && !currentTermState.isLoading && !currentTermState.isError) {
            fetchRecommendation(term, analysisEnabled[term]);
        }
    };

    const handleSwitchChange = (term: string, indicator: string, checked: boolean) => {
        const termKey = term as keyof typeof analysisEnabled;
        const updatedIndicators = { ...analysisEnabled[termKey], [indicator]: checked };
        setAnalysisEnabled(prev => ({ ...prev, [termKey]: updatedIndicators }));
        fetchRecommendation(termKey, updatedIndicators);
    };

    const getRecColor = (recommendation?: string) => {
        if (!recommendation) return 'text-muted-foreground';
        if (recommendation.includes('FUERTE')) return 'text-green-700 dark:text-green-300';
        if (recommendation.includes('COMPRAR')) return 'text-green-600 dark:text-green-400';
        if (recommendation.includes('VENDER')) return 'text-red-600 dark:text-red-400';
        if (recommendation.includes('VENTA')) return 'text-red-700 dark:text-red-300';
        if (recommendation.includes('MANTENER')) return 'text-yellow-500 dark:text-yellow-400';
        return 'text-muted-foreground';
    };

    const renderAnalysis = (term: string) => {
        const { data, isLoading, isError } = recommendations[term as keyof typeof recommendations];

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

    return (
        <Card className="bg-primary/10 border-primary sm:col-span-2 lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recomendación IA por Plazo</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="corto" className="w-full" onValueChange={handleTabChange}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="corto">Corto</TabsTrigger>
                <TabsTrigger value="mediano">Mediano</TabsTrigger>
                <TabsTrigger value="largo">Largo</TabsTrigger>
              </TabsList>
              <TabsContent value="corto" className="p-4 space-y-4">
                {renderAnalysis('corto')}
                <div className="pt-4 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis Técnico</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="rsi-switch" className="font-normal">RSI</Label>
                    <Switch
                      id="rsi-switch"
                      checked={analysisEnabled.corto.rsi}
                      onCheckedChange={(checked) => handleSwitchChange('corto', 'rsi', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="macd-switch" className="font-normal">MACD</Label>
                    <Switch
                      id="macd-switch"
                      checked={analysisEnabled.corto.macd}
                      onCheckedChange={(checked) => handleSwitchChange('corto', 'macd', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="ma-switch" className="font-normal">Medias Móviles</Label>
                    <Switch
                      id="ma-switch"
                      checked={analysisEnabled.corto.movingAverages}
                      onCheckedChange={(checked) => handleSwitchChange('corto', 'movingAverages', checked)}
                    />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="mediano" className="p-4 space-y-4">
                {renderAnalysis('mediano')}
                <div className="pt-4 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis de Sentimiento</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="noticias-switch" className="font-normal">Noticias</Label>
                    <Switch
                      id="noticias-switch"
                      checked={analysisEnabled.mediano.sentimientoNoticias}
                      onCheckedChange={(checked) => handleSwitchChange('mediano', 'sentimientoNoticias', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="social-switch" className="font-normal">Redes Sociales</Label>
                    <Switch
                      id="social-switch"
                      checked={analysisEnabled.mediano.sentimientoSocial}
                      onCheckedChange={(checked) => handleSwitchChange('mediano', 'sentimientoSocial', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whale-switch" className="font-normal">Actividad de Ballenas</Label>
                    <Switch
                      id="whale-switch"
                      checked={analysisEnabled.mediano.whaleActivity}
                      onCheckedChange={(checked) => handleSwitchChange('mediano', 'whaleActivity', checked)}
                    />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="largo" className="p-4 space-y-4">
                {renderAnalysis('largo')}
                <div className="pt-4 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis Fundamental</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="adopcion-switch" className="font-normal">Adopción</Label>
                    <Switch
                      id="adopcion-switch"
                      checked={analysisEnabled.largo.adopcion}
                      onCheckedChange={(checked) => handleSwitchChange('largo', 'adopcion', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="desarrollo-switch" className="font-normal">Desarrollo</Label>
                    <Switch
                      id="desarrollo-switch"
                      checked={analysisEnabled.largo.desarrollo}
                      onCheckedChange={(checked) => handleSwitchChange('largo', 'desarrollo', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="tokenomics-switch" className="font-normal">Tokenomics</Label>
                    <Switch
                      id="tokenomics-switch"
                      checked={analysisEnabled.largo.tokenomics}
                      onCheckedChange={(checked) => handleSwitchChange('largo', 'tokenomics', checked)}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
    )
}

export default RecommendationCard;
