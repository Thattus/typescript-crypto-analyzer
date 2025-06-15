
import { useState, useEffect } from "react";

type WhaleData = {
  week: number;
  month: number;
  year: number;
};

export const useWhaleData = () => {
  const [data, setData] = useState<WhaleData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    // Simulación: reemplaza esto por fetch a edge function en el futuro
    const timeout = setTimeout(() => {
      setData({
        week: 32.1,
        month: 35.8,
        year: 30.4,
      });
      setIsLoading(false);
      setIsError(false);
    }, 900);

    return () => clearTimeout(timeout);
  }, []);

  return { data, isLoading, isError };
};
