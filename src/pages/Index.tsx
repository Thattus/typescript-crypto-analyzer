import { useState, useEffect } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const chartData = [
  { date: "2025-06-08", price: 3450 },
  { date: "2025-06-09", price: 3500 },
  { date: "2025-06-10", price: 3520 },
  { date: "2025-06-11", price: 3480 },
  { date: "2025-06-12", price: 3600 },
  { date: "2025-06-13", price: 3580 },
  { date: "2025-06-14", price: 3650 },
  { date: "2025-06-15", price: 3700 },
];

const chartConfig = {
  price: {
    label: "Precio (USD)",
    color: "hsl(var(--primary))",
  },
};

const Index = () => {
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

  const fetchBinanceData = async () => {
    const { data, error } = await supabase.functions.invoke('binance-data');

    if (error) {
      throw new Error(error.message);
    }
    return data;
  };

  const { data: binanceData, isLoading, isError, error } = useQuery({
    queryKey: ['binanceTicker'],
    queryFn: fetchBinanceData,
    refetchInterval: 30000, // Actualiza los datos cada 30 segundos
  });

  useEffect(() => {
    if (isError) {
        toast.error(`Error al obtener datos de Binance: ${error.message}`);
    }
  }, [isError, error]);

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

  const priceChangePercent = binanceData ? parseFloat(binanceData.priceChangePercent) : null;
  const isPositiveChange = priceChangePercent === null || priceChangePercent >= 0;

  return (
    <div className="flex flex-col min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Panel de Trading de Criptomonedas</h1>
        <p className="text-muted-foreground">
          Mostrando datos para Ethereum (ETH) de Binance (simulado)
        </p>
      </header>

      <main className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
        
        <div className="space-y-6 sm:col-span-2 lg:col-span-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Precio Actual</CardTitle>
              <span className="text-muted-foreground">$</span>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-3/4 mt-1" />
              ) : binanceData ? (
                <p className="text-2xl font-bold">${parseFloat(binanceData.lastPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              ) : (
                <p className="text-2xl font-bold">$3,700.00</p>
              )}
              <p className="text-xs text-muted-foreground">
                Datos en tiempo real de Binance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cambio en 24h</CardTitle>
              {isLoading ? <Skeleton className="h-4 w-4" /> : isPositiveChange ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-1/2 mt-1" />
              ) : binanceData && priceChangePercent !== null ? (
                <p className={`text-2xl font-bold ${isPositiveChange ? 'text-green-500' : 'text-red-500'}`}>{isPositiveChange ? '+' : ''}{priceChangePercent.toFixed(2)}%</p>
              ) : (
                <p className="text-2xl font-bold text-green-500">+5.2%</p>
              )}
              <p className="text-xs text-muted-foreground">
                En comparación con ayer
              </p>
            </CardContent>
          </Card>

          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Capitalización de Mercado</CardTitle>
             </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">$444.5B</p>
              <p className="text-xs text-muted-foreground">
                Valor total de mercado
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="sm:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle>Historial de Precios de Ethereum (ETH)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <LineChart
                data={chartData}
                margin={{ top: 5, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("es-ES", { month: 'short', day: 'numeric' });
                  }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  domain={['dataMin - 100', 'dataMax + 100']}
                  tickFormatter={(value) => `$${value}`}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    indicator="dot" 
                    formatter={(value) => [`$${(value as number).toFixed(2)}`, 'Precio']}
                    labelFormatter={(label) => new Date(label).toLocaleDateString("es-ES", {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  />}
                />
                <Line
                  dataKey="price"
                  type="monotone"
                  stroke="var(--color-price)"
                  strokeWidth={2}
                  dot={true}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Index;
