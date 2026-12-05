import { BranchContext } from './BranchContext';
import React, { useState, useEffect, useCallback } from 'react';
import { IPublicBranch } from '@/types/booking';
import { branchService } from '@/services/booking.service';
import { useCartStore } from '@/stores/useCartStore';
import toast from 'react-hot-toast';

import { storefrontSlug } from '@/config/storefront';

export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const storageKey = 'selectedBranchId:' + (storefrontSlug() ?? 'default');
  const [selectedBranch, setSelectedBranch] = useState<IPublicBranch | null>(null);
  const [branches, setBranches] = useState<IPublicBranch[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(true);
  // isBranchHydrated becomes true only after we've finished loading + attempted localStorage restore
  const [isBranchHydrated, setIsBranchHydrated] = useState(false);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const switchCartBranch = useCartStore((state) => state.switchBranch);

  useEffect(() => {
    let active = true;
    const fetchBranches = async () => {
      try {
        const activeBranches = await branchService.getAllBranches();
        if (!active) return;
        setBranches(activeBranches);

        // Restore persisted branch selection
        const savedId = localStorage.getItem(storageKey) ?? localStorage.getItem('selectedBranchId');
        if (!activeBranches.some(b => b._id === savedId)) switchCartBranch(null);
        if (savedId) {
          const found = activeBranches.find(b => b._id === savedId);
          if (found) {
            // Silently restore — no toast, no noise
            localStorage.removeItem('selectedBranchId');
            localStorage.setItem(storageKey, found._id);
            setSelectedBranch(found);
            switchCartBranch(savedId);
          } else {
            // Saved ID is stale (branch deleted/deactivated) — clean up
            localStorage.removeItem(storageKey);
          }
        }
      } catch (error) {
        console.error('[BranchContext] Failed to load branches:', error);
        // Don't toast here — will be shown by selector if user opens it
      } finally {
        if (active) {
          setIsLoadingBranches(false);
          setIsBranchHydrated(true);
        }
      }
    };

    fetchBranches();
    return () => { active = false; };
  }, [switchCartBranch, storageKey]);

  const selectBranch = useCallback((branch: IPublicBranch) => {
    setSelectedBranch(branch);
    localStorage.setItem(storageKey, branch._id);
    switchCartBranch(branch._id);
    toast.success(`📍 ${branch.name} selected!`, { id: 'branch-select' });
  }, [switchCartBranch, storageKey]);

  const clearSelectedBranch = useCallback(() => {
    setSelectedBranch(null);
    localStorage.removeItem(storageKey);
    switchCartBranch(null);
  }, [switchCartBranch, storageKey]);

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
