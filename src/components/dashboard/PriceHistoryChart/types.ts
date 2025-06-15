
export type PriceHistoryChartProps = {
  asset: "ETH" | "BTC";
  activeRecommendationTab?: "corto" | "mediano" | "largo";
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
