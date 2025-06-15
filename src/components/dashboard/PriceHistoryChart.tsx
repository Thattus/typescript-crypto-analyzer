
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

const chartData = [
  { date: "2025-06-08", price: 3450 },
  { date: "2025-06-09", price: 3500 },
  { date: "2025-06-10", price: 3520 },
  { date: "2025-06-11", price: 3480 },
  { date: "2025-06-12", price: 3600 },
  { date: "2025-06-13", price: 3580 },
  { date: "2025-06-14", price: 3650 },
  { date: "2025-06-15", price: 3700 },
];

const chartConfig = {
  price: {
    label: "Precio (USD)",
    color: "hsl(var(--primary))",
  },
};

const PriceHistoryChart = () => {
  return (
    <Card className="sm:col-span-2 lg:col-span-4">
      <CardHeader>
        <CardTitle>Historial de Precios de Ethereum (ETH)</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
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
                return date.toLocaleDateString("es-ES", { month: 'short', day: 'numeric' });
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={['dataMin - 100', 'dataMax + 100']}
              tickFormatter={(value) => `$${value}`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent 
                indicator="dot" 
                formatter={(value) => [`$${(value as number).toFixed(2)}`, 'Precio']}
                labelFormatter={(label) => new Date(label).toLocaleDateString("es-ES", {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                })}
              />}
            />
            <Line
              dataKey="price"
              type="monotone"
              stroke="var(--color-price)"
              strokeWidth={2}
              dot={true}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default PriceHistoryChart;
