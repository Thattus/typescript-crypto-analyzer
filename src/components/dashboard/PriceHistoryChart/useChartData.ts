
import { useState, useMemo, useCallback } from "react";
import { ChartTimeRange, AssetSymbol, ChartDataState, isValidAssetSymbol, isValidTimeRange } from "./types";
import { BINANCE_INTERVAL_CONFIGURATIONS } from "./constants";
import { convertAssetToTradingSymbol } from "./utils";
import { useBinanceKlineCache } from "@/hooks/useBinanceCache";

export const useOptimizedChartData = (cryptoAsset: AssetSymbol): ChartDataState & {
  selectedTimeRange: ChartTimeRange;
  handleTimeRangeSelection: (newRange: ChartTimeRange) => void;
} => {
  // Validate input parameters
  if (!isValidAssetSymbol(cryptoAsset)) {
    throw new Error(`Invalid crypto asset provided: ${cryptoAsset}`);
  }

  const [selectedTimeRange, setSelectedTimeRange] = useState<ChartTimeRange>("month");

  const chartQueryConfiguration = useMemo(() => {
    if (!isValidTimeRange(selectedTimeRange)) {
      throw new Error(`Invalid time range selected: ${selectedTimeRange}`);
    }

    const { klineInterval, dataPointLimit } = BINANCE_INTERVAL_CONFIGURATIONS[selectedTimeRange];
    const tradingPairSymbol = convertAssetToTradingSymbol(cryptoAsset);
    
    return { 
      symbol: tradingPairSymbol, 
      interval: klineInterval, 
      limit: dataPointLimit 
    };
  }, [selectedTimeRange, cryptoAsset]);

  const binanceDataQueryResult = useBinanceKlineCache(
    chartQueryConfiguration.symbol, 
    chartQueryConfiguration.interval, 
    chartQueryConfiguration.limit
  );

  const handleTimeRangeSelection = useCallback((newTimeRange: ChartTimeRange) => {
    if (!isValidTimeRange(newTimeRange)) {
      console.error(`Invalid time range selection attempted: ${newTimeRange}`);
      return;
    }
    setSelectedTimeRange(newTimeRange);
  }, []);

  return {
    selectedTimeRange,
    handleTimeRangeSelection,
    priceData: binanceDataQueryResult.data,
    isLoadingData: binanceDataQueryResult.isLoading,
    hasDataError: binanceDataQueryResult.isError,
    dataFetchError: binanceDataQueryResult.error,
    isRefetchingData: binanceDataQueryResult.isFetching,
  };
};
