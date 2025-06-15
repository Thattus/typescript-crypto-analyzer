
import { TimeRangeDisplayOption, BinanceIntervalConfig } from "./types";

export const CHART_TIME_RANGE_OPTIONS: TimeRangeDisplayOption[] = [
  { displayLabel: "24h", rangeValue: "day" },
  { displayLabel: "7 días", rangeValue: "week" },
  { displayLabel: "30 días", rangeValue: "month" },
  { displayLabel: "12 meses", rangeValue: "year" },
];

export const BINANCE_INTERVAL_CONFIGURATIONS: Record<string, BinanceIntervalConfig> = {
  day: { klineInterval: "1h", dataPointLimit: 24 },
  week: { klineInterval: "4h", dataPointLimit: 42 },
  month: { klineInterval: "1d", dataPointLimit: 30 },
  year: { klineInterval: "1w", dataPointLimit: 52 },
};

export const PRICE_CHART_THEME_CONFIG = {
  priceLineColor: {
    label: "Precio (USD)",
    color: "hsl(var(--primary))",
  },
};

// Chart visual configuration constants with descriptive names
export const CHART_VISUAL_SETTINGS = {
  containerHeight: 300,
  chartPadding: { top: 5, right: 20, left: 10, bottom: 0 },
  yAxisPaddingAmount: 100,
  priceLineStrokeWidth: 2,
  activeDataPointRadius: 6,
} as const;

// User-facing error messages with descriptive names
export const CHART_ERROR_MESSAGES = {
  PRICE_DATA_FETCH_FAILED: "Error al obtener historial de precios",
  CHART_LOADING_FAILED: "No se pudo cargar el historial de precios.",
} as const;
