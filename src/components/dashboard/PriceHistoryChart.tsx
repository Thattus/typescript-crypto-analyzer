
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  price: {
    label: "Precio (USD)",
    color: "hsl(var(--primary))",
  },
};

type PriceHistoryChartProps = {
  asset: "ETH" | "BTC";
};

const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

const assetToName = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";

const PriceHistoryChart = ({ asset }: PriceHistoryChartProps) => {
  const fetchPriceHistory = async () => {
    const { data, error } = await supabase.functions.invoke('binance-klines', {
      body: { symbol: assetToSymbol(asset) },
    });
    if (error) {
      throw new Error(error.message);
    }
    return data;
  };

  const { data: chartData, isLoading, isError, error } = useQuery({
    queryKey: ['binanceKlines', asset],
    queryFn: fetchPriceHistory,
    staleTime: 1000 * 60 * 60, // 1 hora
  });

  useEffect(() => {
    if (isError) {
        toast.error(`Error al obtener historial de precios: ${error.message}`);
    }
  }, [isError, error]);

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader>
        <CardTitle>
          Historial de Precios de {assetToName(asset)} - Últimos 30 días
        </CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        {isLoading && (
          <div className="h-[300px] w-full flex items-center justify-center pr-4">
            <Skeleton className="h-full w-full" />
          </div>
        )}
        {isError && !isLoading && (
          <div className="h-[300px] w-full flex items-center justify-center text-destructive">
            <p>No se pudo cargar el historial de precios.</p>
          </div>
        )}
        {!isLoading && !isError && chartData && (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, left: 10, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  date.setDate(date.getDate() + 1);
                  return date.toLocaleDateString("es-ES", { month: 'short', day: 'numeric' });
                }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                domain={['dataMin - 100', 'dataMax + 100']}
                tickFormatter={(value) => `$${Number(value).toLocaleString('en-US', {maximumFractionDigits: 0})}`}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent 
                  indicator="dot" 
                  formatter={(value) => [`$${(value as number).toFixed(2)}`, 'Precio']}
                  labelFormatter={(label) => new Date(label + 'T00:00:00').toLocaleDateString("es-ES", {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                />}
              />
              <Line
                dataKey="price"
                type="monotone"
                stroke="var(--color-price)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default PriceHistoryChart;
