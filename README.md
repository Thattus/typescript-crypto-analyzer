# 📈 Trend Whisperer Finance Guru

Panel de trading de criptomonedas (ETH y BTC) en React y TypeScript. Muestra precio, volumen, historial, métricas de ballenas y una recomendación de IA. La interfaz no habla directo con Binance, Etherscan ni OpenRouter: pasa por **Supabase Edge Functions**.

---

## 🎯 Flujo de datos (UI → Supabase → APIs)

La app no lee ni escribe tablas de Postgres. El cliente de Supabase solo invoca funciones. React Query cachea la respuesta en el navegador y cada función tiene una caché en memoria (`EdgeCache`).

```text
  [ VISTA (UI) ]                         [ HOOKS ]                         [ SUPABASE ]                    [ EDGE FUNCTION ]              [ API EXTERNA ]
  Header / Index            ──activo──>  useBinanceTickerCache  ──invoke─> functions.invoke  ─────────> binance-data        ──HTTP──> api.binance.us/ticker
  PriceHistoryChart         ──rango───>  useBinanceKlineCache   ──invoke─> functions.invoke  ─────────> binance-klines      ──HTTP──> api.binance.us/klines
  WhaleMetricsCards         ──asset───>  useWhaleData           ──invoke─> functions.invoke  ─────────> whale-data          ──HTTP──> api.etherscan.io
  RecommendationCard        ──plazo───>  useRecommendation      ──mutate─> functions.invoke  ─────────> get-ai-recommendation ─HTTP─> openrouter.ai
                            <─JSON────   React Query / estado local
```

- **Vista**: `Header` cambia el activo (`ETH` o `BTC`) en `AssetContext`. `Index` reparte precio, ballenas y gráfico. `RecommendationCard` cambia plazo e indicadores.
- **Hooks**: `useBinanceTickerCache`, `useBinanceKlineCache` y `useWhaleData` usan `useQuery`. `useRecommendation` guarda el estado de la IA y dispara `useRecommendationMutation`.
- **Cliente**: `src/integrations/supabase/client.ts` crea el cliente con la URL del proyecto y la clave pública `anon`.
- **Edge Functions**: validan el body, revisan `EdgeCache` y, si no hay dato fresco, llaman a la API externa.

---

## 🌐 Peticiones a las Edge Functions

El navegador llama a `supabase.functions.invoke(nombre, { body })`. La función hace el HTTP hacia afuera.

### Precio 24 h — `binance-data`

```json
{
  "symbols": ["ETHUSDT", "BTCUSDT"]
}
```

Destino: `GET https://api.binance.us/api/v3/ticker/24hr?symbol=ETHUSDT` (una petición por símbolo).

### Gráfico — `binance-klines`

```json
{
  "symbol": "ETHUSDT",
  "interval": "1d",
  "limit": 30
}
```

Destino: `GET https://api.binance.us/api/v3/klines`. La función devuelve velas con `date`, `open`, `high`, `low`, `close` y `volume`. El intervalo y el límite salen del rango elegido en el gráfico.

### Ballenas — `whale-data`

```json
{
  "asset": "ETH"
}
```

Solo acepta `ETH`. Destino: Etherscan (`ethsupply` y el balance de una dirección). La clave `ETHERSCAN_API_KEY` vive en los secretos de la función, no en el frontend.

### Recomendación IA — `get-ai-recommendation`

```json
{
  "term": "corto",
  "asset": "ETH",
  "indicators": {
    "rsi": true,
    "macd": true,
    "movingAverages": true
  }
}
```

`term` puede ser `corto`, `mediano` o `largo`. La función arma un prompt, llama a OpenRouter (`mistralai/mistral-7b-instruct`) y devuelve un arreglo con `tendencia`, `recomendacion` y `justificacion`. La clave `OPENROUTER_API_KEY` también está en los secretos de Supabase.

> Al cambiar de ETH a BTC se vuelven a pedir ticker, gráfico y recomendación. Las ballenas siguen limitadas a ETH.

---

## 🛠️ Tecnologías utilizadas

- **React 18 y TypeScript**: interfaz del panel.
- **Vite**: servidor de desarrollo y build.
- **TanStack React Query**: caché, reintentos y refresco de ticker, velas y ballenas.
- **Supabase JS**: cliente que invoca las Edge Functions.
- **Supabase Edge Functions (Deno)**: proxy hacia Binance, Etherscan y OpenRouter.
- **Tailwind CSS y shadcn/ui**: estilos y componentes del dashboard.
- **Recharts**: gráfico de historial de precio.

---

## 📁 Estructura del proyecto

```text
trend-whisperer-finance-guru/
├── index.html
├── vite.config.ts                          # Servidor en el puerto 8080
├── src/
│   ├── main.tsx
│   ├── App.tsx                             # QueryClient, AssetProvider y rutas
│   ├── pages/
│   │   └── Index.tsx                       # Compone el dashboard
│   ├── context/
│   │   └── AssetContext.tsx                # Activo activo: ETH | BTC
│   ├── hooks/
│   │   ├── useBinanceCache.ts              # Ticker y velas
│   │   ├── useWhaleData.ts
│   │   ├── useRecommendation.ts
│   │   └── useRecommendationMutation.ts
│   ├── components/dashboard/               # Header, métricas, gráfico, recomendación
│   └── integrations/supabase/
│       └── client.ts                       # Cliente de Supabase
└── supabase/functions/
    ├── _shared/cache.ts                    # Caché en memoria de las funciones
    ├── binance-data/index.ts
    ├── binance-klines/index.ts
    ├── whale-data/index.ts
    └── get-ai-recommendation/              # Prompt, OpenRouter y extracción de JSON
```

---

## 🚀 Cómo ejecutar el proyecto

1. Tener **Node.js** y **npm** instalados.
2. En la raíz del proyecto, instalar dependencias:

```sh
npm install
```

3. Levantar el servidor de desarrollo:

```sh
npm run dev
```

4. Abrir el panel en el navegador: [http://localhost:8080](http://localhost:8080).
