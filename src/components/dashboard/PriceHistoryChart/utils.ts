
import { TimeRange } from "./types";

export const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

export const assetToName = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";

// Memoized formatters - these will be created once per time range
export const createXAxisTickFormatter = (range: TimeRange) => {
  switch (range) {
    case "day": // 1h intervals
      return (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString("es-ES", { 
          hour: "2-digit", 
          minute: "2-digit" 
        });
      };
    case "week": // 4h intervals
      return (timestamp: string) => {
        const date = new Date(timestamp);
        return `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:00`;
      };
    case "month": // 1d intervals
      return (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString("es-ES", { 
          month: 'short', 
          day: 'numeric' 
        });
      };
    case "year": // 1w intervals
      return (timestamp: string) => {
        const date = new Date(timestamp);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
      };
    default:
      return (timestamp: string) => timestamp;
  }
};

export const createTooltipLabelFormatter = (range: TimeRange) => {
  return (label: string) => {
    const date = new Date(label + (range === "day" || range === "week" ? "" : 'T00:00:00'));
    return date.toLocaleDateString("es-ES", {
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: "2-digit", 
      minute: "2-digit"
    });
  };
};

// Memoized price formatter
export const formatPrice = (value: number) => 
  `$${Number(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const formatTooltipPrice = (value: number) => 
  `$${value.toFixed(2)}`;
