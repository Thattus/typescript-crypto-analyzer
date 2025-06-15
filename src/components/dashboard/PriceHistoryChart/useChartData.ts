
import { useState, useMemo, useCallback } from "react";
import { ChartTimeRange, AssetSymbol, ChartDataState, BinancePriceData, isValidAssetSymbol, isValidTimeRange } from "./types";
import { BINANCE_INTERVAL_CONFIGURATIONS } from "./constants";
import { convertAssetToTradingSymbol } from "./utils";
import { useBinanceKlineCache } from "@/hooks/useBinanceCache";

// Transform BinanceKlineData to BinancePriceData format
const transformKlineDataToPriceData = (klineData: any[]): BinancePriceData[] => {
  return klineData.map(item => ({
    timestamp: item.date,
    closePrice: item.close,
    openPrice: item.open,
    highPrice: item.high,
    lowPrice: item.low,
    closingPrice: item.close,
    tradingVolume: item.volume,
  }));
};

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

  // Transform the data to match expected format
  const transformedPriceData = useMemo(() => {
    if (!binanceDataQueryResult.data) return undefined;
    return transformKlineDataToPriceData(binanceDataQueryResult.data);
  }, [binanceDataQueryResult.data]);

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
    priceData: transformedPriceData,
    isLoadingData: binanceDataQueryResult.isLoading,
    hasDataError: binanceDataQueryResult.isError,
    dataFetchError: binanceDataQueryResult.error,
    isRefetchingData: binanceDataQueryResult.isFetching,
  };
};
