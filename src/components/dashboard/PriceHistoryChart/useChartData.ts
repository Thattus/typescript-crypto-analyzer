
import { useState, useMemo, useCallback } from "react";
import { TimeRange } from "./types";
import { rangeConfig } from "./constants";
import { assetToSymbol } from "./utils";
import { useBinanceKlineCache } from "@/hooks/useBinanceCache";

export const useChartData = (asset: "ETH" | "BTC") => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>("month");

  const chartConfig = useMemo(() => {
    const { interval, limit } = rangeConfig[selectedTimeRange];
    const symbol = assetToSymbol(asset);
    
    return { symbol, interval, limit };
  }, [selectedTimeRange, asset]);

  const queryResult = useBinanceKlineCache(
    chartConfig.symbol, 
    chartConfig.interval, 
    chartConfig.limit
  );

  const handleTimeRangeChange = useCallback((newRange: TimeRange) => {
    setSelectedTimeRange(newRange);
  }, []);

  return {
    selectedTimeRange,
    handleTimeRangeChange,
    ...queryResult,
  };
};
