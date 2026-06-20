// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { branchService } from '../services/branchService';

// export interface Branch {
//   _id: string;
//   name: string;
//   isActive: boolean;
// }

// interface BranchContextType {
//   selectedBranchId: string;
//   selectedBranchName: string;
//   availableBranches: Branch[];
//   setSelectedBranch: (branchId: string) => void;
//   isLoading: boolean;
//   refreshBranches: () => Promise<void>;
// }

// const BranchContext = createContext<BranchContextType | undefined>(undefined);

// export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
//   // const [selectedBranchId, setSelectedBranchIdState] = useState<string>('all');
//   const [selectedBranchId, setSelectedBranchIdState] = useState<string>('');
//   const [selectedBranchName, setSelectedBranchName] = useState<string>('All Branches');
//   const [isLoading, setIsLoading] = useState(true);

//   const refreshBranches = async () => {
//     try {
//       setIsLoading(true);
//       const branches = await branchService.getAllBranches();
//       setAvailableBranches(branches);

//       // Restore last selected branch from localStorage
//       // const lastSelected = localStorage.getItem('lastSelectedBranchId');
//       const lastSelected = null;
//       if (lastSelected && lastSelected !== 'all' && branches.some((b: any) => b._id === lastSelected)) {
//         // Valid specific branch in localStorage, restore it
//         setSelectedBranchIdState(lastSelected);
//         const match = branches.find((b: any) => b._id === lastSelected);
//         if (match) setSelectedBranchName(match.name);
//       } else if (branches.length > 0) {
//         // Default to first branch (required for product/category creation)
//         const firstBranch = branches[0];
//         setSelectedBranchIdState(firstBranch._id);
//         setSelectedBranchName(firstBranch.name);
//         localStorage.setItem('lastSelectedBranchId', firstBranch._id);
//       } else {
//         // No branches available - fallback to 'all' (shouldn't happen in normal scenarios)
//         setSelectedBranchIdState('all');
//         setSelectedBranchName('All Branches');
//       }
//     } catch (error) {
//       console.error('Failed to load branches:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     refreshBranches();
//   }, []);

//   const setSelectedBranch = (branchId: string) => {
//     setSelectedBranchIdState(branchId);
//     localStorage.setItem('lastSelectedBranchId', branchId);
    
//     if (branchId === 'all') {
//       setSelectedBranchName('All Branches');
//     } else {
//       const match = availableBranches.find(b => b._id === branchId);
//       if (match) {
//         setSelectedBranchName(match.name);
//       }
//     }
//   };

//   return (
//     <BranchContext.Provider
//       value={{
//         selectedBranchId,
//         selectedBranchName,
//         availableBranches,
//         setSelectedBranch,
//         isLoading,
//         refreshBranches,
//       }}
//     >
//       {children}
//     </BranchContext.Provider>
//   );
// };

// export const useBranch = () => {
//   const context = useContext(BranchContext);
//   if (!context) {
//     throw new Error('useBranch must be used within a BranchProvider');
//   }
//   return context;
// };


import React, { createContext, useState, useEffect, useContext } from 'react';
import { branchService } from '../services/branchService';
import { useAuth } from './AuthContext';

export interface Branch {
  _id: string;
  name: string;
  isActive: boolean;
}

interface BranchContextType {
  selectedBranchId: string;
  selectedBranchName: string;
  availableBranches: Branch[];
  setSelectedBranch: (branchId: string) => void;
  isLoading: boolean;
  refreshBranches: () => Promise<void>;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchIdState] = useState<string>('all');
  const [selectedBranchName, setSelectedBranchName] = useState<string>('All Branches');
  const [isLoading, setIsLoading] = useState(true);

  const syncSelectedBranch = (branches: Branch[]) => {
    const currentUserRole = user?.role;
    const userBranchId = user?.branchId ? String(user.branchId) : '';

    // Manager: always lock to assigned branch
    if (currentUserRole === 'manager' && userBranchId) {
      const match = branches.find((b) => b._id === userBranchId);
      setSelectedBranchIdState(userBranchId);
      setSelectedBranchName(match?.name || 'Assigned Branch');
      localStorage.setItem('lastSelectedBranchId', userBranchId);
      return;
    }

    // Admin: restore last selected branch if valid
    const lastSelected = localStorage.getItem('lastSelectedBranchId');
    if (lastSelected && lastSelected !== 'all' && branches.some((b) => b._id === lastSelected)) {
      setSelectedBranchIdState(lastSelected);
      const match = branches.find((b) => b._id === lastSelected);
      setSelectedBranchName(match?.name || 'All Branches');
      return;
    }

    // Admin default: first branch if any
    if (branches.length > 0) {
      const firstBranch = branches[0];
      setSelectedBranchIdState(firstBranch._id);
      setSelectedBranchName(firstBranch.name);
      localStorage.setItem('lastSelectedBranchId', firstBranch._id);
      return;
    }

    setSelectedBranchIdState('all');
    setSelectedBranchName('All Branches');
  };

  // const refreshBranches = async () => {
  //   try {
  //     setIsLoading(true);
  //     const branches = await branchService.getAllBranches();
  //     setAvailableBranches(branches);
  //     syncSelectedBranch(branches);
  //   } catch (error) {
  //     console.error('Failed to load branches:', error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   refreshBranches();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [user?._id, user?.role, user?.branchId]);

const refreshBranches = async () => {

  const token = localStorage.getItem("accessToken");

  if (!token) {
    setAvailableBranches([]);
    setIsLoading(false);
    return;
  }

  try {

    setIsLoading(true);

    const branches = await branchService.getAllBranches();

    setAvailableBranches(branches);

    syncSelectedBranch(branches);

  } catch(error){

    console.error("Failed to load branches:", error);

  } finally {

    setIsLoading(false);

  }
};
  useEffect(() => {

  if (!user) {
    setAvailableBranches([]);
    setIsLoading(false);
    return;
  }

  refreshBranches();

}, [user?._id, user?.role, user?.branchId]);

  const setSelectedBranch = (branchId: string) => {
    // Manager cannot switch away from assigned branch
    if (user?.role === 'manager' && user?.branchId) {
      const forcedBranchId = String(user.branchId);
      const match = availableBranches.find((b) => b._id === forcedBranchId);
      setSelectedBranchIdState(forcedBranchId);
      setSelectedBranchName(match?.name || 'Assigned Branch');
      localStorage.setItem('lastSelectedBranchId', forcedBranchId);
      return;
    }

    setSelectedBranchIdState(branchId);
    localStorage.setItem('lastSelectedBranchId', branchId);

    if (branchId === 'all') {
      setSelectedBranchName('All Branches');
    } else {
      const match = availableBranches.find((b) => b._id === branchId);
      if (match) setSelectedBranchName(match.name);
    }
  };

  return (
    <BranchContext.Provider
      value={{
        selectedBranchId,
        selectedBranchName,
        availableBranches,
        setSelectedBranch,
        isLoading,
        refreshBranches,
      }}
    >
      {children}
    </BranchContext.Provider>
  );
};

export const useBranch = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error('useBranch must be used within a BranchProvider');
  }
  return context;
};