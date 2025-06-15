
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import Header from "@/components/dashboard/Header";
import RecommendationCard from "@/components/dashboard/RecommendationCard";
import MetricsCards from "@/components/dashboard/MetricsCards";
import PriceHistoryChart from "@/components/dashboard/PriceHistoryChart";

const Index = () => {
  const fetchBinanceData = async () => {
    const { data, error } = await supabase.functions.invoke('binance-data');

    if (error) {
      throw new Error(error.message);
    }
    return data;
  };

  const { data: binanceData, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['binanceTicker'],
    queryFn: fetchBinanceData,
    refetchInterval: 30000, // Actualiza los datos cada 30 segundos
  });

  useEffect(() => {
    if (isError) {
        toast.error(`Error al obtener datos de Binance: ${error.message}`);
    }
  }, [isError, error]);

  const priceChangePercent = binanceData ? parseFloat(binanceData.priceChangePercent) : null;
  const isPositiveChange = priceChangePercent === null || priceChangePercent >= 0;

  return (
    <div className="flex flex-col min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <Header />

      <main className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <RecommendationCard />
        
        <MetricsCards 
          isLoading={isFetching}
          binanceData={binanceData}
          priceChangePercent={priceChangePercent}
          isPositiveChange={isPositiveChange}
          onRefresh={refetch}
          isRefetching={isFetching}
        />

        <PriceHistoryChart />
      </main>
    </div>
  );
};

export default Index;
