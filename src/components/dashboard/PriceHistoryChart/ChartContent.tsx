
import { memo, useMemo } from "react";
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
import { 
  chartConfig, 
  CHART_HEIGHT, 
  CHART_MARGINS, 
  Y_AXIS_PADDING, 
  STROKE_WIDTH, 
  ACTIVE_DOT_RADIUS,
  ERROR_MESSAGES 
} from "./constants";
import { 
  createXAxisTickFormatter, 
  createTooltipLabelFormatter,
  formatPrice,
  formatTooltipPrice
} from "./utils";
import { TimeRange, BinanceKlineData } from "./types";

type ChartContentProps = {
  isLoading: boolean;
  isError: boolean;
  chartData: BinanceKlineData[] | undefined;
  selectedTimeRange: TimeRange;
};

const ChartContent = memo(({ 
  isLoading, 
  isError, 
  chartData, 
  selectedTimeRange 
}: ChartContentProps) => {
  // Memoize formatters to prevent recreation on every render
  const xAxisFormatter = useMemo(
    () => createXAxisTickFormatter(selectedTimeRange),
    [selectedTimeRange]
  );

  const tooltipLabelFormatter = useMemo(
    () => createTooltipLabelFormatter(selectedTimeRange),
    [selectedTimeRange]
  );

  const tooltipFormatter = useMemo(
    () => (value: number) => [formatTooltipPrice(value), 'Precio'],
    []
  );

  if (isLoading) {
    return (
      <div className={`h-[${CHART_HEIGHT}px] w-full flex items-center justify-center pr-4`}>
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (isError && !isLoading) {
    return (
      <div className={`h-[${CHART_HEIGHT}px] w-full flex items-center justify-center text-destructive`}>
        <p>{ERROR_MESSAGES.LOAD_ERROR}</p>
      </div>
    );
  }

  if (!isLoading && !isError && chartData) {
    return (
      <ChartContainer config={chartConfig} className={`h-[${CHART_HEIGHT}px] w-full`}>
        <LineChart
          data={chartData}
          margin={CHART_MARGINS}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={xAxisFormatter}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            domain={[`dataMin - ${Y_AXIS_PADDING}`, `dataMax + ${Y_AXIS_PADDING}`]}
            tickFormatter={formatPrice}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent 
                indicator="dot" 
                formatter={tooltipFormatter}
                labelFormatter={tooltipLabelFormatter}
              />
            }
          />
          <Line
            dataKey="price"
            type="monotone"
            stroke="var(--color-price)"
            strokeWidth={STROKE_WIDTH}
            dot={false}
            activeDot={{ r: ACTIVE_DOT_RADIUS }}
          />
        </LineChart>
      </ChartContainer>
    );
  }

  return null;
});

ChartContent.displayName = "ChartContent";

export default ChartContent;
