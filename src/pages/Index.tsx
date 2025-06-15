
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase, isSupabaseConnected } from "@/lib/supabaseClient";
import { toast } from "sonner";

import Header from "@/components/dashboard/Header";
import RecommendationCard from "@/components/dashboard/RecommendationCard";
import MetricsCards from "@/components/dashboard/MetricsCards";
import PriceHistoryChart from "@/components/dashboard/PriceHistoryChart";

const Index = () => {
  const fetchBinanceData = async () => {
    if (!supabase) {
      throw new Error("El cliente de Supabase no está inicializado. Por favor, revisa tu conexión.");
    }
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
    enabled: isSupabaseConnected, // Solo se ejecuta si supabase está conectado
  });

  useEffect(() => {
    if (isError) {
        toast.error(`Error al obtener datos de Binance: ${error.message}`);
    }
  }, [isError, error]);

  if (!isSupabaseConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
        <div className="max-w-lg p-8 bg-card rounded-lg shadow-lg border border-destructive/50">
          <h1 className="text-2xl font-bold text-destructive mb-4">Error de Configuración de Supabase</h1>
          <p className="text-muted-foreground">
            No se encontraron las credenciales de Supabase. La aplicación no puede funcionar correctamente sin ellas.
          </p>
          <div className="mt-6 text-left">
            <p className="font-semibold text-foreground">Pasos para solucionarlo:</p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-2">
              <li>Verifica que has conectado tu proyecto a Supabase en la configuración de Lovable.</li>
              <li>Si el problema persiste, intenta desconectar y volver a conectar la integración de Supabase. Esto suele refrescar las credenciales.</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const priceChangePercent = binanceData ? parseFloat(binanceData.priceChangePercent) : null;
  const isPositiveChange = priceChangePercent === null || priceChangePercent >= 0;

  return (
    <div className="flex flex-col min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <Header />

      <main className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <RecommendationCard />
        
        <MetricsCards 
          isLoading={isLoading}
          binanceData={binanceData}
          priceChangePercent={priceChangePercent}
          isPositiveChange={isPositiveChange}
        />

        <PriceHistoryChart />
      </main>
    </div>
  );
};

export default Index;
