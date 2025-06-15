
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
  activeRecommendationTab?: "corto" | "mediano" | "largo";
};

const assetToSymbol = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "BTCUSDT" : "ETHUSDT";

const assetToName = (asset: "ETH" | "BTC") =>
  asset === "BTC" ? "Bitcoin (BTC)" : "Ethereum (ETH)";

const allTimeRanges = [
  { label: "24h", value: "day" },
  { label: "7 días", value: "week" },
  { label: "30 días", value: "month" },
  { label: "12 meses", value: "year" },
];

const shortTermTimeRanges = [
  { label: "24h", value: "day" },
  { label: "3 días", value: "threeDays" },
];

const rangeConfig: Record<string, { interval: string; limit: number }> = {
  day: { interval: "1h", limit: 24 },
  threeDays: { interval: "4h", limit: 18 }, // 18 intervals of 4h = 3 days
  week: { interval: "4h", limit: 42 },
  month: { interval: "1d", limit: 30 },
  year: { interval: "1w", limit: 52 },
};

const PriceHistoryChart = ({ asset, activeRecommendationTab }: PriceHistoryChartProps) => {
  const isShortTerm = activeRecommendationTab === "corto";
  const timeRanges = isShortTerm ? shortTermTimeRanges : allTimeRanges;
  
  const [range, setRange] = useState<"day" | "threeDays" | "week" | "month" | "year">(
    isShortTerm ? "threeDays" : "month"
  );

  // Update range when switching between recommendation tabs
  useEffect(() => {
    if (isShortTerm && !["day", "threeDays"].includes(range)) {
      setRange("threeDays");
    } else if (!isShortTerm && ["threeDays"].includes(range)) {
      setRange("month");
    }
  }, [isShortTerm, range]);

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

  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <CardTitle>
          Historial de Precios de {assetToName(asset)}
          {isShortTerm && " (Máximo 3 días para análisis corto plazo)"}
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
              onClick={() => setRange(value as "day" | "threeDays" | "week" | "month" | "year")}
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
                    const date = new Date(label + (range === "day" || range === "threeDays" || range === "week" ? "" : 'T00:00:00'));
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
