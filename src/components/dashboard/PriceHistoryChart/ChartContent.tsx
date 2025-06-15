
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
  PRICE_CHART_THEME_CONFIG, 
  CHART_VISUAL_SETTINGS, 
  CHART_ERROR_MESSAGES 
} from "./constants";
import { 
  createChartXAxisTickFormatter, 
  createTooltipDateFormatter,
  formatPriceForYAxis,
  formatPriceForTooltip
} from "./utils";
import { ChartVisualizationProps, BinancePriceData, isValidBinancePriceData } from "./types";

const PriceChartVisualization = memo(({ 
  isLoadingChartData, 
  hasChartDataError, 
  chartPriceData, 
  activeTimeRange 
}: ChartVisualizationProps) => {
  
  // Validate chart data if present
  const validatedChartData = useMemo(() => {
    if (!chartPriceData) return undefined;
    
    const isDataValid = chartPriceData.every(dataPoint => 
      isValidBinancePriceData(dataPoint)
    );
    
    if (!isDataValid) {
      console.error('Invalid price data detected in chart');
      return undefined;
    }
    
    return chartPriceData;
  }, [chartPriceData]);

  // Memoize formatters to prevent recreation on every render
  const xAxisTickFormatter = useMemo(
    () => createChartXAxisTickFormatter(activeTimeRange),
    [activeTimeRange]
  );

  const tooltipDateFormatter = useMemo(
    () => createTooltipDateFormatter(activeTimeRange),
    [activeTimeRange]
  );

  const tooltipPriceFormatter = useMemo(
    () => (priceValue: number) => [formatPriceForTooltip(priceValue), 'Precio'],
    []
  );

  if (isLoadingChartData) {
    return (
      <div className={`h-[${CHART_VISUAL_SETTINGS.containerHeight}px] w-full flex items-center justify-center pr-4`}>
        <Skeleton 
          className="h-full w-full" 
          aria-label="Cargando gráfico de precios"
        />
      </div>
    );
  }

  if (hasChartDataError && !isLoadingChartData) {
    return (
      <div 
        className={`h-[${CHART_VISUAL_SETTINGS.containerHeight}px] w-full flex items-center justify-center text-destructive`}
        role="alert"
        aria-live="polite"
      >
        <p>{CHART_ERROR_MESSAGES.CHART_LOADING_FAILED}</p>
      </div>
    );
  }

  if (!isLoadingChartData && !hasChartDataError && validatedChartData) {
    return (
      <ChartContainer 
        config={PRICE_CHART_THEME_CONFIG} 
        className={`h-[${CHART_VISUAL_SETTINGS.containerHeight}px] w-full`}
      >
        <LineChart
          data={validatedChartData}
          margin={CHART_VISUAL_SETTINGS.chartPadding}
          aria-label={`Gráfico de precios para rango de tiempo: ${activeTimeRange}`}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={xAxisTickFormatter}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            domain={[
              `dataMin - ${CHART_VISUAL_SETTINGS.yAxisPaddingAmount}`, 
              `dataMax + ${CHART_VISUAL_SETTINGS.yAxisPaddingAmount}`
            ]}
            tickFormatter={formatPriceForYAxis}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent 
                indicator="dot" 
                formatter={tooltipPriceFormatter}
                labelFormatter={tooltipDateFormatter}
              />
            }
          />
          <Line
            dataKey="closePrice"
            type="monotone"
            stroke="var(--color-priceLineColor)"
            strokeWidth={CHART_VISUAL_SETTINGS.priceLineStrokeWidth}
            dot={false}
            activeDot={{ r: CHART_VISUAL_SETTINGS.activeDataPointRadius }}
          />
        </LineChart>
      </ChartContainer>
    );
  }

  return null;
});

PriceChartVisualization.displayName = "PriceChartVisualization";

export default PriceChartVisualization;
