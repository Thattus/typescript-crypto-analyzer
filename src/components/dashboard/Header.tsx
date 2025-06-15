
import React from 'react';
import { Switch } from "@/components/ui/switch";
import { useAsset } from "@/context/AssetContext";
import { ToggleLeft, ToggleRight } from "lucide-react";

const Header = () => {
  const { asset, setAsset } = useAsset();

  // `checked` será true para BTC, false para ETH
  const isBTC = asset === "BTC";

  const handleToggle = () => {
    setAsset(isBTC ? "ETH" : "BTC");
  };

  return (
    <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold">
          Panel de Trading de Criptomonedas{" "}
          <span className="inline-block align-text-bottom ml-2 px-2 py-1 rounded bg-primary/10 border text-primary text-base font-normal">
            {asset}
          </span>
        </h1>
        <p className="text-muted-foreground">
          Mostrando datos para <b>{asset === "ETH" ? "Ethereum (ETH)" : "Bitcoin (BTC)"}</b> de Binance (simulado)
        </p>
      </div>
      <div className="flex items-center gap-2 mt-2 sm:mt-0">
        <ToggleLeft className={`h-5 w-5 ${!isBTC ? "text-blue-600" : "text-muted-foreground"}`} />
        <Switch
          checked={isBTC}
          onCheckedChange={handleToggle}
          aria-label="Cambiar entre ETH y BTC"
        />
        <ToggleRight className={`h-5 w-5 ${isBTC ? "text-yellow-500" : "text-muted-foreground"}`} />
        <span className="ml-2 text-sm font-medium">
          {isBTC ? "BTC" : "ETH"}
        </span>
      </div>
    </header>
  );
};

export default Header;
