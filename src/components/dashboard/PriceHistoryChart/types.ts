
export type PriceHistoryChartProps = {
  asset: "ETH" | "BTC";
};

export type TimeRange = "day" | "week" | "month" | "year";

export type TimeRangeOption = {
  label: string;
  value: string;
};

export type RangeConfig = {
  interval: string;
  limit: number;
};

export interface BinanceKlineData {
  date: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
