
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

// Chart styling constants
export const CHART_HEIGHT = 300;
export const CHART_MARGINS = { top: 5, right: 20, left: 10, bottom: 0 };
export const Y_AXIS_PADDING = 100;
export const STROKE_WIDTH = 2;
export const ACTIVE_DOT_RADIUS = 6;

// Error and loading messages
export const ERROR_MESSAGES = {
  FETCH_ERROR: "Error al obtener historial de precios",
  LOAD_ERROR: "No se pudo cargar el historial de precios.",
} as const;
