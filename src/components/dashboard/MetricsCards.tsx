
import { ArrowUp, ArrowDown, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

interface MetricsCardsProps {
  isLoading: boolean;
  binanceData: any;
  priceChangePercent: number | null;
  isPositiveChange: boolean;
  onRefresh: () => void;
  isRefetching: boolean;
}

// Función para formatear números de manera segura
const formatPrice = (price: string | number | null | undefined): string => {
  if (price === null || price === undefined) return '$0.00';
  
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  if (isNaN(numPrice)) return '$0.00';
  
  return `$${numPrice.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
};

// Función para formatear volumen de manera segura
const formatVolume = (volume: string | number | null | undefined): string => {
  if (volume === null || volume === undefined) return '$0';
  
  const numVolume = typeof volume === 'string' ? parseFloat(volume) : volume;
  
  if (isNaN(numVolume)) return '$0';
  
  return `$${numVolume.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

// Función para formatear porcentaje de manera segura
const formatPercentage = (percent: number | null | undefined, isPositive: boolean): string => {
  if (percent === null || percent === undefined || isNaN(percent)) {
    return '+0.00%';
  }
  
  const sign = isPositive ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
};

// Validación de props
const validateProps = (props: MetricsCardsProps): boolean => {
  const { isLoading, onRefresh, isRefetching } = props;
  
  return (
    typeof isLoading === 'boolean' &&
    typeof isRefetching === 'boolean' &&
    typeof onRefresh === 'function'
  );
};

const MetricsCards = ({ 
  isLoading, 
  binanceData, 
  priceChangePercent, 
  isPositiveChange, 
  onRefresh, 
  isRefetching 
}: MetricsCardsProps) => {
  
  // Validación temprana de props
  if (!validateProps({ isLoading, binanceData, priceChangePercent, isPositiveChange, onRefresh, isRefetching })) {
    console.error('MetricsCards: props inválidas');
    return (
      <div className="space-y-6 sm:col-span-2 lg:col-span-1">
        <Card>
          <CardContent className="p-6">
            <p className="text-destructive">Error: Datos inválidos</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Función optimizada para manejar refresh
  const handleRefresh = () => {
    if (isRefetching) {
      console.log('Refresh ya en progreso, ignorando...');
      return;
    }
    
    try {
      onRefresh();
    } catch (error) {
      console.error('Error al ejecutar refresh:', error);
    }
  };

  return (
    <div className="space-y-6 sm:col-span-2 lg:col-span-1">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Precio Actual</CardTitle>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleRefresh} 
            disabled={isRefetching} 
            className="h-8 w-8 -mt-2 -mr-2"
            aria-label="Actualizar datos de precio"
            title={isRefetching ? "Actualizando..." : "Actualizar datos"}
          >
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isRefetching ? "animate-spin" : ""}`} />
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-3/4 mt-1" />
          ) : (
            <p className="text-2xl font-bold" title={`Precio actual: ${formatPrice(binanceData?.lastPrice)}`}>
              {formatPrice(binanceData?.lastPrice)}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Datos en tiempo real de Binance
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cambio en 24h</CardTitle>
          {isLoading ? (
            <Skeleton className="h-4 w-4" />
          ) : (
            <div title={isPositiveChange ? "Tendencia alcista" : "Tendencia bajista"}>
              {isPositiveChange ? (
                <ArrowUp className="h-4 w-4 text-green-500" aria-label="Subida de precio" />
              ) : (
                <ArrowDown className="h-4 w-4 text-red-500" aria-label="Bajada de precio" />
              )}
            </div>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-1/2 mt-1" />
          ) : (
            <p 
              className={`text-2xl font-bold ${isPositiveChange ? 'text-green-500' : 'text-red-500'}`}
              title={`Cambio en 24h: ${formatPercentage(priceChangePercent, isPositiveChange)}`}
            >
              {formatPercentage(priceChangePercent, isPositiveChange)}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            En comparación con ayer
          </p>
        </CardContent>
      </Card>

      <Card>
         <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Volumen (24h)</CardTitle>
          <span className="text-muted-foreground" title="Denominado en USDT">USDT</span>
         </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-3/4 mt-1" />
          ) : (
            <p 
              className="text-2xl font-bold"
              title={`Volumen en 24h: ${formatVolume(binanceData?.quoteVolume)}`}
            >
              {formatVolume(binanceData?.quoteVolume)}
            </p>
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
