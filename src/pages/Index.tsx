
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Header from "@/components/dashboard/Header";
import RecommendationCard from "@/components/dashboard/RecommendationCard";
import MetricsCards from "@/components/dashboard/MetricsCards";
import PriceHistoryChart from "@/components/dashboard/PriceHistoryChart";
import WhaleMetricsCards from "@/components/dashboard/WhaleMetricsCards";
import { useWhaleData } from "@/hooks/useWhaleData";
import { useAsset } from "@/context/AssetContext";

const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

const Index = () => {
  const { asset } = useAsset();

  const fetchBinanceData = async () => {
    const { data, error } = await supabase.functions.invoke('binance-data', {
      body: { symbol: assetToSymbol(asset) },
    });
    if (error) {
      throw new Error(error.message);
    }
    return data;
  };

  const { data: binanceData, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['binanceTicker', asset],
    queryFn: fetchBinanceData,
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (isError) {
      toast.error(`Error al obtener datos de Binance: ${error.message}`);
    }
  }, [isError, error]);

  const priceChangePercent = binanceData ? parseFloat(binanceData.priceChangePercent) : null;
  const isPositiveChange = priceChangePercent === null || priceChangePercent >= 0;

  const whale = useWhaleData(asset);

  return (
    <div className="flex flex-col min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <Header />

      <main className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <RecommendationCard />
        
        <div className="flex flex-col gap-6 sm:col-span-2 lg:col-span-1">
          <MetricsCards 
            isLoading={isFetching}
            binanceData={binanceData}
            priceChangePercent={priceChangePercent}
            isPositiveChange={isPositiveChange}
            onRefresh={refetch}
            isRefetching={isFetching}
          />
          <WhaleMetricsCards 
            isLoading={whale.isLoading}
            data={whale.data}
            isError={whale.isError}
          />
        </div>

        <PriceHistoryChart asset={asset} />
      </main>
    </div>
  );
};

export default Index;
