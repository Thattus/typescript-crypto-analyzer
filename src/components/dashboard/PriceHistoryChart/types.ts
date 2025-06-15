
export type AssetSymbol = "ETH" | "BTC";

export type PriceHistoryChartProps = {
  asset: AssetSymbol;
};

export type ChartTimeRange = "day" | "week" | "month" | "year";

export type TimeRangeDisplayOption = {
  displayLabel: string;
  rangeValue: string;
};

export type BinanceIntervalConfig = {
  klineInterval: string;
  dataPointLimit: number;
};

export interface BinancePriceData {
  timestamp: string;
  closePrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closingPrice: number;
  tradingVolume: number;
}

// Validation interfaces for better type safety
export interface ValidatedChartProps {
  asset: AssetSymbol;
}

export interface ChartDataState {
  priceData: BinancePriceData[] | undefined;
  isLoadingData: boolean;
  hasDataError: boolean;
  dataFetchError: Error | null;
  isRefetchingData: boolean;
}

export interface TimeRangeControllerProps {
  currentSelectedRange: ChartTimeRange;
  onTimeRangeSelection: (newRange: ChartTimeRange) => void;
  isDataLoading: boolean;
}

export interface ChartVisualizationProps {
  isLoadingChartData: boolean;
  hasChartDataError: boolean;
  chartPriceData: BinancePriceData[] | undefined;
  activeTimeRange: ChartTimeRange;
}

// Type guards for runtime validation
export const isValidAssetSymbol = (asset: string): asset is AssetSymbol => {
  return asset === "ETH" || asset === "BTC";
};

export const isValidTimeRange = (range: string): range is ChartTimeRange => {
  return ["day", "week", "month", "year"].includes(range);
};

export const isValidBinancePriceData = (data: any): data is BinancePriceData => {
  return (
    typeof data === 'object' &&
    typeof data.timestamp === 'string' &&
    typeof data.closePrice === 'number' &&
    typeof data.openPrice === 'number' &&
    typeof data.highPrice === 'number' &&
    typeof data.lowPrice === 'number' &&
    typeof data.closingPrice === 'number' &&
    typeof data.tradingVolume === 'number'
  );
};
