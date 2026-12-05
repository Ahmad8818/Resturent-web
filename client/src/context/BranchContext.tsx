import { createContext, useContext } from 'react';
import type { IPublicBranch } from '@/types/booking';

interface BranchContextType {
  selectedBranch: IPublicBranch | null;
  selectBranch: (branch: IPublicBranch) => void;
  branches: IPublicBranch[];
  isLoadingBranches: boolean;
  /** True once the initial load + localStorage restore is complete */
  isBranchHydrated: boolean;
  clearSelectedBranch: () => void;
  userCoords: { latitude: number; longitude: number } | null;
  requestUserLocation: () => void;
}

export const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const useBranchContext = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error('useBranchContext must be used within a BranchProvider');
  }
  return context;
};
