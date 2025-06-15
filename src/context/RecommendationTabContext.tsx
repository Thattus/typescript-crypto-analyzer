
import { createContext, useContext, useState, ReactNode } from 'react';

type RecommendationTab = 'corto' | 'mediano' | 'largo';

interface RecommendationTabContextType {
  activeTab: RecommendationTab;
  setActiveTab: (tab: RecommendationTab) => void;
}

const RecommendationTabContext = createContext<RecommendationTabContextType | undefined>(undefined);

export const useRecommendationTab = () => {
  const context = useContext(RecommendationTabContext);
  if (context === undefined) {
    throw new Error('useRecommendationTab must be used within a RecommendationTabProvider');
  }
  return context;
};

interface RecommendationTabProviderProps {
  children: ReactNode;
}

export const RecommendationTabProvider = ({ children }: RecommendationTabProviderProps) => {
  const [activeTab, setActiveTab] = useState<RecommendationTab>('corto');

  return (
    <RecommendationTabContext.Provider value={{ activeTab, setActiveTab }}>
      {children}
    </RecommendationTabContext.Provider>
  );
};
