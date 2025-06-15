import { useEffect, memo } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PriceHistoryChartProps, isValidAssetSymbol } from "./types";
import { CHART_ERROR_MESSAGES } from "./constants";
import { getAssetDisplayName } from "./utils";
import { useOptimizedChartData } from "./useChartData";
import TimeRangeController from "./TimeRangeSelector";
import PriceChartVisualization from "./ChartContent";

const OptimizedPriceHistoryChart = memo(({ asset }: PriceHistoryChartProps) => {
  // Validate props at runtime
  if (!isValidAssetSymbol(asset)) {
    throw new Error(`Invalid asset provided to PriceHistoryChart: ${asset}`);
  }

  const {
    selectedTimeRange: currentTimeRange,
    handleTimeRangeSelection: onTimeRangeChange,
    priceData: historicalPriceData,
    isLoadingData: isChartDataLoading,
    hasDataError: isChartDataError,
    dataFetchError: chartDataError,
    isRefetchingData: isRefetchingChartData
  } = useOptimizedChartData(asset);

  useEffect(() => {
    if (isChartDataError && chartDataError) {
      const errorMessage = `${CHART_ERROR_MESSAGES.PRICE_DATA_FETCH_FAILED}: ${chartDataError.message}`;
      toast.error(errorMessage);
      console.error('Chart data fetch error:', chartDataError);
    }
  }, [isChartDataError, chartDataError]);

  const assetDisplayName = getAssetDisplayName(asset);

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <CardTitle>
          Historial de Precios de {assetDisplayName}
        </CardTitle>
        <TimeRangeController 
          currentSelectedRange={currentTimeRange}
          onTimeRangeSelection={onTimeRangeChange}
          isDataLoading={isRefetchingChartData}
        />
      </CardHeader>
      <CardContent className="pl-2">
        <PriceChartVisualization 
          isLoadingChartData={isChartDataLoading}
          hasChartDataError={isChartDataError}
          chartPriceData={historicalPriceData}
          activeTimeRange={currentTimeRange}
        />
      </CardContent>
    </Card>
  );
});

OptimizedPriceHistoryChart.displayName = "OptimizedPriceHistoryChart";

export default OptimizedPriceHistoryChart;
