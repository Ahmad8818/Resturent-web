import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { IPublicBranch } from '@/types/booking';
import { branchService } from '@/services/booking.service';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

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

const BranchContext = createContext<BranchContextType | undefined>(undefined);

const STORAGE_KEY = 'selectedBranchId';

export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedBranch, setSelectedBranch] = useState<IPublicBranch | null>(null);
  const [branches, setBranches] = useState<IPublicBranch[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(true);
  // isBranchHydrated becomes true only after we've finished loading + attempted localStorage restore
  const [isBranchHydrated, setIsBranchHydrated] = useState(false);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const switchCartBranch = useCartStore((state) => state.switchBranch);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const activeBranches = await branchService.getAllBranches();
        setBranches(activeBranches);

        // Restore persisted branch selection
        const savedId = localStorage.getItem(STORAGE_KEY);
        if (savedId) {
          const found = activeBranches.find(b => b._id === savedId);
          if (found) {
            // Silently restore — no toast, no noise
            setSelectedBranch(found);
            switchCartBranch(savedId);
          } else {
            // Saved ID is stale (branch deleted/deactivated) — clean up
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch (error) {
        console.error('[BranchContext] Failed to load branches:', error);
        // Don't toast here — will be shown by selector if user opens it
      } finally {
        setIsLoadingBranches(false);
        // Mark hydration complete AFTER we've attempted restore
        setIsBranchHydrated(true);
      }
    };

    fetchBranches();
  }, [switchCartBranch]);

  const selectBranch = useCallback((branch: IPublicBranch) => {
    setSelectedBranch(branch);
    localStorage.setItem(STORAGE_KEY, branch._id);
    switchCartBranch(branch._id);
    toast.success(`📍 ${branch.name} selected!`, { id: 'branch-select' });
  }, [switchCartBranch]);

  const clearSelectedBranch = useCallback(() => {
    setSelectedBranch(null);
    localStorage.removeItem(STORAGE_KEY);
    switchCartBranch(null);
  }, [switchCartBranch]);

  const requestUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        toast.success('Location updated!', { id: 'location-update' });
      },
      (error) => {
        console.warn('[BranchContext] Geolocation error:', error);
        toast.error('Could not get your location. Please select a branch manually.');
      }
    );
  }, []);

  return (
    <BranchContext.Provider
      value={{
        selectedBranch,
        selectBranch,
        branches,
        isLoadingBranches,
        isBranchHydrated,
        clearSelectedBranch,
        userCoords,
        requestUserLocation,
      }}
    >
      {children}
    </BranchContext.Provider>
  );
};

export const useBranchContext = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error('useBranchContext must be used within a BranchProvider');
  }
  return context;
};
