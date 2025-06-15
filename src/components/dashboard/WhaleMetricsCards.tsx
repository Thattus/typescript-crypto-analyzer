
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Volume } from "lucide-react";

type Props = {
  isLoading: boolean;
  data: { week: number; month: number; year: number } | null;
  isError: boolean;
};

const periods = [
  { key: "week", label: "Última semana" },
  { key: "month", label: "Último mes" },
  { key: "year", label: "Último año" },
] as const;

const formatPercent = (value: number | null | undefined) => {
  if (value == null || isNaN(value)) return "0.0%";
  return `${value.toFixed(1)}%`;
};

const WhaleMetricsCards = ({ isLoading, data, isError }: Props) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <Volume className="h-5 w-5 text-blue-500" />
          <CardTitle className="text-sm font-medium">ETH de Ballenas</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
          {periods.map(({ key, label }) => (
            <div key={key} className="flex flex-col items-start">
              <span className="text-xs text-muted-foreground">{label}</span>
              {isLoading ? (
                <Skeleton className="h-7 w-16 mt-2" />
              ) : isError ? (
                <span className="text-sm text-destructive mt-2">Error</span>
              ) : (
                <span
                  className="text-xl font-bold mt-2"
                  title={`Porcentaje de ETH en ballenas (${label})`}
                >
                  {formatPercent(data?.[key])}
                </span>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          % del total de ETH en wallets con &gt;10.000 ETH
        </p>
      </CardContent>
    </Card>
  );
};

export default WhaleMetricsCards;
