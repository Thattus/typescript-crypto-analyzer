
import { TimeRangeOption, RangeConfig } from "./types";

export const timeRanges: TimeRangeOption[] = [
  { label: "24h", value: "day" },
  { label: "7 días", value: "week" },
  { label: "30 días", value: "month" },
  { label: "12 meses", value: "year" },
];

export const rangeConfig: Record<string, RangeConfig> = {
  day: { interval: "1h", limit: 24 },
  week: { interval: "4h", limit: 42 },
  month: { interval: "1d", limit: 30 },
  year: { interval: "1w", limit: 52 },
};

export const chartConfig = {
  price: {
    label: "Precio (USD)",
    color: "hsl(var(--primary))",
  },
};
