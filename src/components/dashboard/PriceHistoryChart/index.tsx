
import { useEffect, memo } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PriceHistoryChartProps } from "./types";
import { ERROR_MESSAGES } from "./constants";
import { assetToName } from "./utils";
import { useChartData } from "./useChartData";
import TimeRangeSelector from "./TimeRangeSelector";
import ChartContent from "./ChartContent";

const PriceHistoryChart = memo(({ asset }: PriceHistoryChartProps) => {
  const {
    selectedTimeRange,
    handleTimeRangeChange,
    data: chartData,
    isLoading,
    isError,
    error,
    isFetching
  } = useChartData(asset);

  useEffect(() => {
    if (isError && error) {
      toast.error(`${ERROR_MESSAGES.FETCH_ERROR}: ${error.message}`);
    }
  }, [isError, error]);

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <CardTitle>
          Historial de Precios de {assetToName(asset)}
        </CardTitle>
        <TimeRangeSelector 
          selectedRange={selectedTimeRange}
          onRangeChange={handleTimeRangeChange}
          isLoading={isFetching}
        />
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContent 
          isLoading={isLoading}
          isError={isError}
          chartData={chartData}
          selectedTimeRange={selectedTimeRange}
        />
      </CardContent>
    </Card>
  );
});

PriceHistoryChart.displayName = "PriceHistoryChart";

export default PriceHistoryChart;
