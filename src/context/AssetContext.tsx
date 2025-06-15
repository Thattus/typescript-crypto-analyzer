
import React, { createContext, useContext, useState } from "react";

type Asset = "ETH" | "BTC";

type AssetContextType = {
  asset: Asset;
  setAsset: (asset: Asset) => void;
};

const AssetContext = createContext<AssetContextType | undefined>(undefined);

export const AssetProvider = ({ children }: { children: React.ReactNode }) => {
  const [asset, setAsset] = useState<Asset>("ETH");
  return (
    <AssetContext.Provider value={{ asset, setAsset }}>
      {children}
    </AssetContext.Provider>
  );
};

export const useAsset = () => {
  const context = useContext(AssetContext);
  if (!context) {
    throw new Error("useAsset debe usarse dentro de un AssetProvider");
  }
  return context;
};
