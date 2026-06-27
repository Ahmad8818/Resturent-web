import React, { createContext, useContext, useState, useEffect } from 'react';
import { IBranch } from '@/types/booking';
import { branchService } from '@/services/booking.service';
import toast from 'react-hot-toast';

interface BranchContextType {
  selectedBranch: IBranch | null;
  selectBranch: (branch: IBranch) => void;
  branches: IBranch[];
  isLoadingBranches: boolean;
  clearSelectedBranch: () => void;
  userCoords: { latitude: number; longitude: number } | null;
  requestUserLocation: () => void;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(true);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Load active branches
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const activeBranches = await branchService.getAllBranches();
        setBranches(activeBranches);

        // Retrieve remembered branch
        const rememberedBranchId = localStorage.getItem('selectedBranchId');
        if (rememberedBranchId) {
          const found = activeBranches.find(b => b._id === rememberedBranchId);
          if (found) {
            setSelectedBranch(found);
          }
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
        toast.error('Failed to load restaurant locations');
      } finally {
        setIsLoadingBranches(false);
      }
    };

    fetchBranches();
  }, []);

  const selectBranch = (branch: IBranch) => {
    setSelectedBranch(branch);
    localStorage.setItem('selectedBranchId', branch._id);
    toast.success(`Welcome to ${branch.name}!`);
  };

  const clearSelectedBranch = () => {
    setSelectedBranch(null);
    localStorage.removeItem('selectedBranchId');
  };

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        toast.success('Location updated successfully');
      },
      (error) => {
        console.warn('Geolocation error:', error);
        toast.error('Failed to get your location. Please select manually.');
      }
    );
  };

  return (
    <BranchContext.Provider
      value={{
        selectedBranch,
        selectBranch,
        branches,
        isLoadingBranches,
        clearSelectedBranch,
        userCoords,
        requestUserLocation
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
