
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
import { chartConfig } from "./constants";
import { getXAxisTickFormatter, getLabelFormatter } from "./utils";
import { TimeRange } from "./types";

interface BinanceKlineData {
  date: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

type ChartContentProps = {
  isLoading: boolean;
  isError: boolean;
  chartData: BinanceKlineData[] | undefined;
  range: TimeRange;
};

const ChartContent = ({ isLoading, isError, chartData, range }: ChartContentProps) => {
  if (isLoading) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center pr-4">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (isError && !isLoading) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center text-destructive">
        <p>No se pudo cargar el historial de precios.</p>
      </div>
    );
  }

  if (!isLoading && !isError && chartData) {
    return (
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
            tickFormatter={getXAxisTickFormatter(range)}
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
              labelFormatter={getLabelFormatter(range)}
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
    );
  }

  return null;
};

export default ChartContent;
