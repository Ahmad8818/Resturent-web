import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { branchService } from '../services/branchService';
import { useAuth } from './AuthContext';
import type { IBranch as Branch } from '../types/branch';
import { PrivateQueryBoundary } from './PrivateQueryBoundary';
export type { IBranch as Branch } from '../types/branch';

interface BranchContextType {
  selectedBranchId: string;
  selectedBranchName: string;
  selectedRestaurantId: string;
  availableBranches: Branch[];
  canSelectAll: boolean;
  setSelectedBranch: (id: string) => void;
  setSelectedRestaurant: (id: string) => void;
  refreshBranches: () => Promise<void>;
  isLoading: boolean;
}
const BranchContext = createContext<BranchContextType | undefined>(undefined);

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return <AccountBranches key={user?._id ?? 'guest'}>{children}</AccountBranches>;
}

function AccountBranches({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(() => localStorage.getItem('restaurantId') || user?.restaurantId || '');
  const [directory, setDirectory] = useState<Awaited<ReturnType<typeof branchService.getDirectory>>>();
  const [selection, setSelection] = useState(() => localStorage.getItem('selectedBranchId') || user?.branchId || 'all');
  const [loading, setLoading] = useState(Boolean(user));
  const pending = useRef<AbortController | null>(null);
  const refreshBranches = useCallback(async () => {
    pending.current?.abort();
    if (!user || !['admin','manager','waiter'].includes(user.role)) { setLoading(false); return; }
    const request = new AbortController();
    pending.current = request;
    setLoading(true);
    try {
      const result = await branchService.getDirectory(request.signal);
      if (request.signal.aborted) return;
      const saved = localStorage.getItem('selectedBranchId');
      const valid = result.data.some(b => b._id === saved) || (saved === 'all' && result.scope.canSelectAll);
      const next = valid && saved ? saved : result.scope.selectedBranchId ?? result.data[0]?._id ?? 'all';
      localStorage.setItem('selectedBranchId', next);
      setSelection(next);
      setDirectory(result);
    } catch {
      if (!request.signal.aborted) setDirectory(undefined);
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [user?._id, user?.role, user?.branchId, user?.managerScope, restaurant]);

  useEffect(() => {
    void refreshBranches();
    return () => pending.current?.abort();
  }, [refreshBranches]);
  const setSelectedRestaurant = (id: string) => {
    if (!id || restaurant === id) return;
    pending.current?.abort();
    localStorage.setItem('restaurantId', id);
    localStorage.removeItem('selectedBranchId');
    setDirectory(undefined);
    setSelection('all');
    setLoading(true);
    setRestaurant(id);
  };
  const setSelectedBranch = (id: string) => {
    if (!(id === 'all' && directory?.scope.canSelectAll) && !directory?.data.some(b => b._id === id)) return;
    localStorage.setItem('selectedBranchId', id);
    setSelection(id);
  };
  const branches = directory?.data ?? [];
  const selectedRestaurantId = directory?.scope.restaurantId || restaurant;
  const value = { selectedBranchId: selection, selectedRestaurantId, availableBranches: branches,
    selectedBranchName: branches.find(b => b._id === selection)?.name ?? (selection === 'all' ? 'All Branches' : 'Assigned Branch'),
    canSelectAll: directory?.scope.canSelectAll === true, setSelectedBranch, setSelectedRestaurant, refreshBranches, isLoading: loading };
  return <BranchContext.Provider value={value}>
    <PrivateQueryBoundary key={JSON.stringify([user?._id, selectedRestaurantId, selection])}>{loading && user ? null : children}</PrivateQueryBoundary>
  </BranchContext.Provider>;
}

export function useBranch() {
  const context = useContext(BranchContext);
  if (!context) throw new Error('useBranch must be used inside BranchProvider');
  return context;
}
