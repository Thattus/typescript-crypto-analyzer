import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type WhaleData = {
  week: number;
  month: number;
  year: number;
};

// Recibe el asset para devolver datos simulados diferentes
export const useWhaleData = (asset: "ETH" | "BTC" = "ETH") => {
  return useQuery<WhaleData, Error>({
    queryKey: ['whale-data', asset],
    queryFn: async () => {
      if (asset !== "ETH") {
        throw new Error("Solo ETH está soportado actualmente");
      }

      const { data, error } = await supabase.functions.invoke('whale-data', {
        body: { asset }
      });

      if (error) {
        throw new Error(`Error al obtener datos de ballenas: ${error.message}`);
      }

      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchInterval: 5 * 60 * 1000, // 5 minutos
    retry: (failureCount, error: any) => {
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};
