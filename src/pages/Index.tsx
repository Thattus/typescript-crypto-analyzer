import { useEffect } from "react";
import { toast } from "sonner";
import Header from "@/components/dashboard/Header";
import RecommendationCard from "@/components/dashboard/RecommendationCard";
import MetricsCards from "@/components/dashboard/MetricsCards";
import PriceHistoryChart from "@/components/dashboard/PriceHistoryChart";
import WhaleMetricsCards from "@/components/dashboard/WhaleMetricsCards";
import { useWhaleData } from "@/hooks/useWhaleData";
import { useAsset } from "@/context/AssetContext";
import { useBinanceTickerCache } from "@/hooks/useBinanceCache";
import { RecommendationTabProvider } from "@/context/RecommendationTabContext";
import ErrorBoundary from "@/components/ErrorBoundary";

const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

const IndexContent = () => {
  const { asset } = useAsset();
  const { activeTab } = useRecommendationTab();

  // Use the new optimized cache hook for multiple symbols
  const { 
    data: binanceData, 
    isFetching, 
    isError, 
    error, 
    refetch 
  } = useBinanceTickerCache(["ETHUSDT", "BTCUSDT"]);

  useEffect(() => {
    if (isError) {
      toast.error(`Error al obtener datos de Binance: ${error?.message}`);
    }
  }, [isError, error]);

  // Get data for current asset
  const currentSymbol = assetToSymbol(asset);
  const currentAssetData = binanceData?.[currentSymbol];
  
  const priceChangePercent = currentAssetData ? parseFloat(currentAssetData.priceChangePercent) : null;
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
            binanceData={currentAssetData}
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

        <div className="sm:col-span-2 lg:col-span-4">
          <ErrorBoundary>
            <PriceHistoryChart asset={asset} />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
};

const Index = () => {
  return (
    <RecommendationTabProvider>
      <IndexContent />
    </RecommendationTabProvider>
  );
};

export default Index;
