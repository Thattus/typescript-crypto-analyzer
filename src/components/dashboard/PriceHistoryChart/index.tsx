
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBinanceKlineCache } from "@/hooks/useBinanceCache";
import { PriceHistoryChartProps, TimeRange } from "./types";
import { rangeConfig } from "./constants";
import { assetToSymbol, assetToName } from "./utils";
import TimeRangeSelector from "./TimeRangeSelector";
import ChartContent from "./ChartContent";

const PriceHistoryChart = ({ asset }: PriceHistoryChartProps) => {
  const [range, setRange] = useState<TimeRange>("month");

  const { interval, limit } = rangeConfig[range];
  const symbol = assetToSymbol(asset);

  const { 
    data: chartData, 
    isLoading, 
    isError, 
    error, 
    refetch, 
    isFetching 
  } = useBinanceKlineCache(symbol, interval, limit);

  useEffect(() => {
    if (isError) {
      toast.error(`Error al obtener historial de precios: ${error?.message}`);
    }
  }, [isError, error]);

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <CardTitle>
          Historial de Precios de {assetToName(asset)}
        </CardTitle>
        <TimeRangeSelector 
          range={range}
          setRange={setRange}
          isFetching={isFetching}
        />
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContent 
          isLoading={isLoading}
          isError={isError}
          chartData={chartData}
          range={range}
        />
      </CardContent>
    </Card>
  );
};

export default PriceHistoryChart;
