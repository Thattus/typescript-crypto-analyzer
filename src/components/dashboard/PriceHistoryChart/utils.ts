import { ChartTimeRange, AssetSymbol, isValidAssetSymbol, isValidTimeRange, BinancePriceData } from "./types";
import { BinanceKlineData } from "@/hooks/useBinanceCache";

export const convertAssetToTradingSymbol = (asset: AssetSymbol): string => {
  if (!isValidAssetSymbol(asset)) {
    throw new Error(`Invalid asset symbol: ${asset}`);
  }
  return asset === "BTC" ? "BTCUSDT" : "ETHUSDT";
};

export const getAssetDisplayName = (asset: AssetSymbol): string => {
  if (!isValidAssetSymbol(asset)) {
    throw new Error(`Invalid asset symbol: ${asset}`);
  }
  return asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";
};

export const transformKlineDataToPriceData = (klineData: BinanceKlineData[]): BinancePriceData[] => {
  return klineData.map(item => ({
    timestamp: item.date,
    closePrice: item.close,
    openPrice: item.open,
    highPrice: item.high,
    lowPrice: item.low,
    tradingVolume: item.volume,
  }));
};

// Memoized formatters with descriptive names and validation
export const createChartXAxisTickFormatter = (timeRange: ChartTimeRange) => {
  if (!isValidTimeRange(timeRange)) {
    throw new Error(`Invalid time range for X-axis formatter: ${timeRange}`);
  }

  switch (timeRange) {
    case "day": // 1h intervals
      return (timestampString: string) => {
        const dateObject = new Date(timestampString);
        return dateObject.toLocaleTimeString("es-ES", { 
          hour: "2-digit", 
          minute: "2-digit" 
        });
      };
    case "week": // 4h intervals
      return (timestampString: string) => {
        const dateObject = new Date(timestampString);
        return `${dateObject.getDate()}/${dateObject.getMonth() + 1} ${dateObject.getHours()}:00`;
      };
    case "month": // 1d intervals
      return (timestampString: string) => {
        const dateObject = new Date(timestampString);
        return dateObject.toLocaleDateString("es-ES", { 
          month: 'short', 
          day: 'numeric' 
        });
      };
    case "year": // 1w intervals
      return (timestampString: string) => {
        const dateObject = new Date(timestampString);
        return `${dateObject.getDate()}/${dateObject.getMonth() + 1}/${dateObject.getFullYear()}`;
      };
    default:
      return (timestampString: string) => timestampString;
  }
};

export const createTooltipDateFormatter = (timeRange: ChartTimeRange) => {
  if (!isValidTimeRange(timeRange)) {
    throw new Error(`Invalid time range for tooltip formatter: ${timeRange}`);
  }

  return (timestampLabel: string) => {
    const dateObject = new Date(timestampLabel + (timeRange === "day" || timeRange === "week" ? "" : 'T00:00:00'));
    return dateObject.toLocaleDateString("es-ES", {
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: "2-digit", 
      minute: "2-digit"
    });
  };
};

// Price formatting utilities with validation
export const formatPriceForYAxis = (priceValue: number): string => {
  if (typeof priceValue !== 'number' || isNaN(priceValue)) {
    throw new Error(`Invalid price value for Y-axis formatting: ${priceValue}`);
  }
  return `$${Number(priceValue).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

export const formatPriceForTooltip = (priceValue: number): string => {
  if (typeof priceValue !== 'number' || isNaN(priceValue)) {
    throw new Error(`Invalid price value for tooltip formatting: ${priceValue}`);
  }
  return `$${priceValue.toFixed(2)}`;
};
