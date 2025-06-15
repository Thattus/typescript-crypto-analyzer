
import { useState, useEffect } from "react";

type WhaleData = {
  week: number;
  month: number;
  year: number;
};

// Recibe el asset para devolver datos simulados diferentes
export const useWhaleData = (asset: "ETH" | "BTC" = "ETH") => {
  const [data, setData] = useState<WhaleData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setIsLoading(true);

    // Demo: diferentes datos fake según activo
    const timeout = setTimeout(() => {
      if (asset === "ETH") {
        setData({
          week: 32.1,
          month: 35.8,
          year: 30.4,
        });
      } else {
        setData({
          week: 9.6,
          month: 10.1,
          year: 11.4,
        });
      }
      setIsLoading(false);
      setIsError(false);
    }, 900);

    return () => clearTimeout(timeout);
  }, [asset]);

  return { data, isLoading, isError };
};
