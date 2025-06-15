
import { ArrowUp, ArrowDown } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricsCardsProps {
  isLoading: boolean;
  binanceData: any;
  priceChangePercent: number | null;
  isPositiveChange: boolean;
}

const MetricsCards = ({ isLoading, binanceData, priceChangePercent, isPositiveChange }: MetricsCardsProps) => {
  return (
    <div className="space-y-6 sm:col-span-2 lg:col-span-1">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Precio Actual</CardTitle>
          <span className="text-muted-foreground">$</span>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-3/4 mt-1" />
          ) : binanceData ? (
            <p className="text-2xl font-bold">${parseFloat(binanceData.lastPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          ) : (
            <p className="text-2xl font-bold">$0.00</p>
          )}
          <p className="text-xs text-muted-foreground">
            Datos en tiempo real de Binance
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cambio en 24h</CardTitle>
          {isLoading ? <Skeleton className="h-4 w-4" /> : isPositiveChange ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-1/2 mt-1" />
          ) : binanceData && priceChangePercent !== null ? (
            <p className={`text-2xl font-bold ${isPositiveChange ? 'text-green-500' : 'text-red-500'}`}>{isPositiveChange ? '+' : ''}{priceChangePercent.toFixed(2)}%</p>
          ) : (
            <p className="text-2xl font-bold text-green-500">+0.00%</p>
          )}
          <p className="text-xs text-muted-foreground">
            En comparación con ayer
          </p>
        </CardContent>
      </Card>

      <Card>
         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Volumen (24h)</CardTitle>
          <span className="text-muted-foreground">USDT</span>
         </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-3/4 mt-1" />
          ) : binanceData ? (
            <p className="text-2xl font-bold">${parseFloat(binanceData.quoteVolume).toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
          ) : (
            <p className="text-2xl font-bold">$0</p>
          )}
          <p className="text-xs text-muted-foreground">
            Volumen de transacciones
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MetricsCards;
