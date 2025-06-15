
import { useEffect, useState } from "react";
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
import { useBinanceKlineCache } from "@/hooks/useBinanceCache";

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

const timeRanges = [
  { label: "24h", value: "day" },
  { label: "3 días", value: "threeDays" },
];

const rangeConfig: Record<string, { interval: string; limit: number }> = {
  day: { interval: "1h", limit: 24 },
  threeDays: { interval: "4h", limit: 18 }, // 18 intervals of 4h = 3 days
};

const PriceHistoryChart = ({ asset }: PriceHistoryChartProps) => {
  const [range, setRange] = useState<"day" | "threeDays">("threeDays");

  const { interval, limit } = rangeConfig[range];
  const symbol = assetToSymbol(asset);

  const { 
    data: chartData, 
    isLoading, 
    isError, 
    error, 
    refetch, 
    isFetching 
  } = useBinanceKlineCache(symbol, interval, limit);

  useEffect(() => {
    if (isError) {
      toast.error(`Error al obtener historial de precios: ${error?.message}`);
    }
  }, [isError, error]);

  // Formatters by range
  const getXAxisTickFormatter = () => {
    switch (range) {
      case "day": // 1h
        return (value: string) => {
          const date = new Date(value);
          return date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
        };
      case "threeDays": // 4h
        return (value: string) => {
          const date = new Date(value);
          return `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:00`;
        };
      default:
        return (value: string) => value;
    }
  };

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <CardTitle>
          Historial de Precios de {assetToName(asset)} (Últimos 3 días máximo)
        </CardTitle>
        {/* Selector de Rango */}
        <div className="flex gap-2">
          {timeRanges.map(({ label, value }) => (
            <button
              key={value}
              className={`px-3 py-1 rounded transition-colors text-xs font-medium ${
                range === value
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
              onClick={() => setRange(value as "day" | "threeDays")}
              disabled={isFetching && range === value}
            >
              {label}
            </button>
          ))}
        </div>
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
                tickFormatter={getXAxisTickFormatter()}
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
                  labelFormatter={(label) => {
                    const date = new Date(label + (range === "day" || range === "threeDays" ? "" : 'T00:00:00'));
                    return date.toLocaleDateString("es-ES", {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: "2-digit", minute: "2-digit"
                    });
                  }}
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
