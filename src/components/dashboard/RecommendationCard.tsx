
import { useState } from "react";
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

const RecommendationCard = () => {
    const [analysisEnabled, setAnalysisEnabled] = useState({
        corto: {
          rsi: true,
          macd: true,
          movingAverages: true,
        },
        mediano: {
          sentimientoNoticias: true,
          sentimientoSocial: true,
          whaleActivity: true,
        },
        largo: {
          adopcion: true,
          desarrollo: true,
          tokenomics: true,
        },
    });

    const getShortTermRecommendation = () => {
        const { rsi, macd, movingAverages } = analysisEnabled.corto;
        const enabledCount = [rsi, macd, movingAverages].filter(Boolean).length;

        if (enabledCount === 3) {
          return { text: 'COMPRA FUERTE', color: 'text-green-700 dark:text-green-300', description: 'Fuerte señal alcista de múltiples indicadores.' };
        }
        if (enabledCount === 2) {
          return { text: 'COMPRAR', color: 'text-green-600 dark:text-green-400', description: 'Momentum alcista a corto plazo.' };
        }
        if (enabledCount === 1) {
          return { text: 'MANTENER', color: 'text-yellow-500 dark:text-yellow-400', description: 'Señales mixtas. Precaución.' };
        }
        return { text: 'SIN DATOS', color: 'text-muted-foreground', description: 'Seleccione al menos un indicador.' };
    };
    
    const getMediumTermRecommendation = () => {
        const { sentimientoNoticias, sentimientoSocial, whaleActivity } = analysisEnabled.mediano;
        const enabledCount = [sentimientoNoticias, sentimientoSocial, whaleActivity].filter(Boolean).length;
    
        if (enabledCount === 3) {
          return { text: 'COMPRA FUERTE', color: 'text-green-700 dark:text-green-300', description: 'Fuerte sentimiento positivo y actividad de ballenas.' };
        }
        if (enabledCount === 2) {
          return { text: 'COMPRAR', color: 'text-green-600 dark:text-green-400', description: 'Sentimiento general positivo.' };
        }
        if (enabledCount === 1) {
          return { text: 'MANTENER', color: 'text-yellow-500 dark:text-yellow-400', description: 'Señales de sentimiento mixtas.' };
        }
        return { text: 'SIN DATOS', color: 'text-muted-foreground', description: 'Seleccione al menos un indicador de sentimiento.' };
    };

    const getLongTermRecommendation = () => {
        const { adopcion, desarrollo, tokenomics } = analysisEnabled.largo;
        const enabledCount = [adopcion, desarrollo, tokenomics].filter(Boolean).length;
    
        if (enabledCount === 3) {
          return { text: 'COMPRA FUERTE', color: 'text-green-700 dark:text-green-300', description: 'Fundamentales sólidos y perspectiva positiva.' };
        }
        if (enabledCount === 2) {
          return { text: 'COMPRAR', color: 'text-green-600 dark:text-green-400', description: 'Fundamentales mayormente positivos.' };
        }
        if (enabledCount === 1) {
          return { text: 'MANTENER', color: 'text-yellow-500 dark:text-yellow-400', description: 'Fundamentales mixtos. Observar.' };
        }
        return { text: 'SIN DATOS', color: 'text-muted-foreground', description: 'Seleccione al menos un indicador fundamental.' };
    };

    const shortTermRec = getShortTermRecommendation();
    const mediumTermRec = getMediumTermRecommendation();
    const longTermRec = getLongTermRecommendation();

    return (
        <Card className="bg-primary/10 border-primary sm:col-span-2 lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recomendación IA por Plazo</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="corto" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="corto">Corto</TabsTrigger>
                <TabsTrigger value="mediano">Mediano</TabsTrigger>
                <TabsTrigger value="largo">Largo</TabsTrigger>
              </TabsList>
              <TabsContent value="corto" className="p-3 space-y-2">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${shortTermRec.color}`}>{shortTermRec.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {shortTermRec.description}
                  </p>
                </div>
                <div className="pt-3 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis Técnico</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="rsi-switch" className="font-normal">RSI</Label>
                    <Switch
                      id="rsi-switch"
                      checked={analysisEnabled.corto.rsi}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, corto: { ...prev.corto, rsi: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="macd-switch" className="font-normal">MACD</Label>
                    <Switch
                      id="macd-switch"
                      checked={analysisEnabled.corto.macd}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, corto: { ...prev.corto, macd: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="ma-switch" className="font-normal">Medias Móviles</Label>
                    <Switch
                      id="ma-switch"
                      checked={analysisEnabled.corto.movingAverages}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, corto: { ...prev.corto, movingAverages: checked } }))}
                    />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="mediano" className="p-3 space-y-2">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${mediumTermRec.color}`}>{mediumTermRec.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {mediumTermRec.description}
                  </p>
                </div>
                <div className="pt-3 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis de Sentimiento</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="noticias-switch" className="font-normal">Noticias</Label>
                    <Switch
                      id="noticias-switch"
                      checked={analysisEnabled.mediano.sentimientoNoticias}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, mediano: { ...prev.mediano, sentimientoNoticias: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="social-switch" className="font-normal">Redes Sociales</Label>
                    <Switch
                      id="social-switch"
                      checked={analysisEnabled.mediano.sentimientoSocial}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, mediano: { ...prev.mediano, sentimientoSocial: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whale-switch" className="font-normal">Actividad de Ballenas</Label>
                    <Switch
                      id="whale-switch"
                      checked={analysisEnabled.mediano.whaleActivity}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, mediano: { ...prev.mediano, whaleActivity: checked } }))}
                    />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="largo" className="p-3 space-y-2">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${longTermRec.color}`}>{longTermRec.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {longTermRec.description}
                  </p>
                </div>
                <div className="pt-3 border-t space-y-2">
                  <p className="text-sm font-medium">Análisis Fundamental</p>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="adopcion-switch" className="font-normal">Adopción</Label>
                    <Switch
                      id="adopcion-switch"
                      checked={analysisEnabled.largo.adopcion}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, largo: { ...prev.largo, adopcion: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="desarrollo-switch" className="font-normal">Desarrollo</Label>
                    <Switch
                      id="desarrollo-switch"
                      checked={analysisEnabled.largo.desarrollo}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, largo: { ...prev.largo, desarrollo: checked } }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="tokenomics-switch" className="font-normal">Tokenomics</Label>
                    <Switch
                      id="tokenomics-switch"
                      checked={analysisEnabled.largo.tokenomics}
                      onCheckedChange={(checked) => setAnalysisEnabled(prev => ({ ...prev, largo: { ...prev.largo, tokenomics: checked } }))}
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
