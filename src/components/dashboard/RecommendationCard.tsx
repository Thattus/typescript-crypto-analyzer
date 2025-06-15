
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
import { useAsset } from "@/context/AssetContext";
import { useRecommendation } from "@/hooks/useRecommendation";
import { useRecommendationTab } from "@/context/RecommendationTabContext";
import AnalysisDisplay from "./AnalysisDisplay";
import AnalysisSwitches from "./AnalysisSwitches";

const cortoSwitches = [
    { id: 'rsi-switch', label: 'RSI', indicator: 'rsi' },
    { id: 'macd-switch', label: 'MACD', indicator: 'macd' },
    { id: 'ma-switch', label: 'Medias Móviles', indicator: 'movingAverages' },
];
const medianoSwitches = [
    { id: 'noticias-switch', label: 'Noticias', indicator: 'sentimientoNoticias' },
    { id: 'social-switch', label: 'Redes Sociales', indicator: 'sentimientoSocial' },
    { id: 'whale-switch', label: 'Actividad de Ballenas', indicator: 'whaleActivity' },
];
const largoSwitches = [
    { id: 'adopcion-switch', label: 'Adopción', indicator: 'adopcion' },
    { id: 'desarrollo-switch', label: 'Desarrollo', indicator: 'desarrollo' },
    { id: 'tokenomics-switch', label: 'Tokenomics', indicator: 'tokenomics' },
];

const RecommendationCard = () => {
    const { asset } = useAsset();
    const { setActiveTab } = useRecommendationTab();
    const { recommendations, analysisEnabled, handleTabChange, handleSwitchChange } = useRecommendation(asset);

    const handleTabChangeWithContext = (value: string) => {
        setActiveTab(value as 'corto' | 'mediano' | 'largo');
        handleTabChange(value);
    };

    return (
        <Card className="bg-primary/10 border-primary sm:col-span-2 lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recomendación IA por Plazo</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="corto" className="w-full" onValueChange={handleTabChangeWithContext}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="corto">Corto</TabsTrigger>
                <TabsTrigger value="mediano">Mediano</TabsTrigger>
                <TabsTrigger value="largo">Largo</TabsTrigger>
              </TabsList>
              <TabsContent value="corto" className="p-4 space-y-4">
                <AnalysisDisplay recommendation={recommendations.corto} />
                <AnalysisSwitches 
                    term="corto"
                    title="Análisis Técnico"
                    switches={cortoSwitches}
                    enabledIndicators={analysisEnabled.corto}
                    onSwitchChange={handleSwitchChange}
                />
              </TabsContent>
              <TabsContent value="mediano" className="p-4 space-y-4">
                <AnalysisDisplay recommendation={recommendations.mediano} />
                <AnalysisSwitches 
                    term="mediano"
                    title="Análisis de Sentimiento"
                    switches={medianoSwitches}
                    enabledIndicators={analysisEnabled.mediano}
                    onSwitchChange={handleSwitchChange}
                />
              </TabsContent>
              <TabsContent value="largo" className="p-4 space-y-4">
                <AnalysisDisplay recommendation={recommendations.largo} />
                <AnalysisSwitches 
                    term="largo"
                    title="Análisis Fundamental"
                    switches={largoSwitches}
                    enabledIndicators={analysisEnabled.largo}
                    onSwitchChange={handleSwitchChange}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
    )
}

export default RecommendationCard;
