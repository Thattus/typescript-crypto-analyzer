
import { TimeRange } from "./types";

export const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

export const assetToName = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";

export const getXAxisTickFormatter = (range: TimeRange) => {
  switch (range) {
    case "day": // 1h
      return (value: string) => {
        const date = new Date(value);
        return date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
      };
    case "week": // 4h
      return (value: string) => {
        const date = new Date(value);
        return `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:00`;
      };
    case "month": // 1d
      return (value: string) => {
        const date = new Date(value);
        return date.toLocaleDateString("es-ES", { month: 'short', day: 'numeric' });
      };
    case "year": // 1w
      return (value: string) => {
        const date = new Date(value);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
      };
    default:
      return (value: string) => value;
  }
};

export const getLabelFormatter = (range: TimeRange) => {
  return (label: string) => {
    const date = new Date(label + (range === "day" || range === "week" ? "" : 'T00:00:00'));
    return date.toLocaleDateString("es-ES", {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: "2-digit", minute: "2-digit"
    });
  };
};
