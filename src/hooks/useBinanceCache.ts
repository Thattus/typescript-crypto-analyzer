
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface BinanceTickerData {
  symbol: string;
  priceChangePercent: string;
  lastPrice: string;
  volume: string;
  [key: string]: any;
}

interface BinanceKlineData {
  date: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export const useBinanceTickerCache = (
  symbols: string[] = ["ETHUSDT", "BTCUSDT"]
): UseQueryResult<{ [symbol: string]: BinanceTickerData }> => {
  return useQuery({
    queryKey: ['binance-ticker-cache', symbols.sort().join(',')],
    queryFn: async () => {
      console.log('Fetching ticker data for symbols:', symbols);
      
      const { data, error } = await supabase.functions.invoke('binance-data', {
        body: { symbols }
      });
      
      if (error) {
        throw new Error(`Error fetching ticker data: ${error.message}`);
      }
      
      return data;
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    refetchInterval: 60 * 1000, // Auto-refetch every minute
    retry: (failureCount, error: any) => {
      // Don't retry on client errors (4xx)
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      // Retry up to 3 times for server errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useBinanceKlineCache = (
  symbol: string,
  interval: string = "1d",
  limit: number = 30
): UseQueryResult<BinanceKlineData[]> => {
  return useQuery({
    queryKey: ['binance-klines-cache', symbol, interval, limit],
    queryFn: async () => {
      console.log(`Fetching klines data for ${symbol} ${interval}`);
      
      const { data, error } = await supabase.functions.invoke('binance-klines', {
        body: { symbol, interval, limit }
      });
      
      if (error) {
        throw new Error(`Error fetching klines data: ${error.message}`);
      }
      
      return data;
    },
    staleTime: getStaleTime(interval),
    refetchInterval: getRefetchInterval(interval),
    retry: (failureCount, error: any) => {
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

function getStaleTime(interval: string): number {
  // Stale time in milliseconds based on interval
  switch (interval) {
    case '1m': return 30 * 1000;     // 30 seconds
    case '5m': return 2 * 60 * 1000; // 2 minutes
    case '1h': return 10 * 60 * 1000; // 10 minutes
    case '4h': return 30 * 60 * 1000; // 30 minutes
    case '1d': return 60 * 60 * 1000; // 1 hour
    case '1w': return 4 * 60 * 60 * 1000; // 4 hours
    default: return 5 * 60 * 1000;   // 5 minutes
  }
}

function getRefetchInterval(interval: string): number {
  // Auto-refetch interval in milliseconds
  switch (interval) {
    case '1m': return 60 * 1000;     // 1 minute
    case '5m': return 5 * 60 * 1000; // 5 minutes
    case '1h': return 15 * 60 * 1000; // 15 minutes
    case '4h': return 60 * 60 * 1000; // 1 hour
    case '1d': return 4 * 60 * 60 * 1000; // 4 hours
    case '1w': return 12 * 60 * 60 * 1000; // 12 hours
    default: return 5 * 60 * 1000;   // 5 minutes
  }
}
