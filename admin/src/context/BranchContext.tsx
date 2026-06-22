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


// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { branchService } from '../services/branchService';
// import { useAuth } from './AuthContext';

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
//   const { user } = useAuth();

//   const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
//   const [selectedBranchId, setSelectedBranchIdState] = useState<string>('all');
//   const [selectedBranchName, setSelectedBranchName] = useState<string>('All Branches');
//   const [isLoading, setIsLoading] = useState(true);

//   const syncSelectedBranch = (branches: Branch[]) => {
//     const currentUserRole = user?.role;
//     const userBranchId = user?.branchId ? String(user.branchId) : '';

//     // Manager: always lock to assigned branch
//     if (currentUserRole === 'manager' && userBranchId) {
//       const match = branches.find((b) => b._id === userBranchId);
//       setSelectedBranchIdState(userBranchId);
//       setSelectedBranchName(match?.name || 'Assigned Branch');
//       localStorage.setItem('lastSelectedBranchId', userBranchId);
//       return;
//     }

//     // Admin: restore last selected branch if valid
//     const lastSelected = localStorage.getItem('lastSelectedBranchId');
//     if (lastSelected && lastSelected !== 'all' && branches.some((b) => b._id === lastSelected)) {
//       setSelectedBranchIdState(lastSelected);
//       const match = branches.find((b) => b._id === lastSelected);
//       setSelectedBranchName(match?.name || 'All Branches');
//       return;
//     }

//     // Admin default: first branch if any
//     if (branches.length > 0) {
//       const firstBranch = branches[0];
//       setSelectedBranchIdState(firstBranch._id);
//       setSelectedBranchName(firstBranch.name);
//       localStorage.setItem('lastSelectedBranchId', firstBranch._id);
//       return;
//     }

//     setSelectedBranchIdState('all');
//     setSelectedBranchName('All Branches');
//   };

//   // const refreshBranches = async () => {
//   //   try {
//   //     setIsLoading(true);
//   //     const branches = await branchService.getAllBranches();
//   //     setAvailableBranches(branches);
//   //     syncSelectedBranch(branches);
//   //   } catch (error) {
//   //     console.error('Failed to load branches:', error);
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };

//   // useEffect(() => {
//   //   refreshBranches();
//   //   // eslint-disable-next-line react-hooks/exhaustive-deps
//   // }, [user?._id, user?.role, user?.branchId]);

// const refreshBranches = async () => {

//   const token = localStorage.getItem("accessToken");

//   if (!token) {
//     setAvailableBranches([]);
//     setIsLoading(false);
//     return;
//   }

//   try {

//     setIsLoading(true);

//     const branches = await branchService.getAllBranches();

//     setAvailableBranches(branches);

//     syncSelectedBranch(branches);

//   } catch(error){

//     console.error("Failed to load branches:", error);

//   } finally {

//     setIsLoading(false);

//   }
// };
//   useEffect(() => {

//   if (!user) {
//     setAvailableBranches([]);
//     setIsLoading(false);
//     return;
//   }

//   refreshBranches();

// }, [user?._id, user?.role, user?.branchId]);

//   const setSelectedBranch = (branchId: string) => {
//     // Manager cannot switch away from assigned branch
//     if (user?.role === 'manager' && user?.branchId) {
//       const forcedBranchId = String(user.branchId);
//       const match = availableBranches.find((b) => b._id === forcedBranchId);
//       setSelectedBranchIdState(forcedBranchId);
//       setSelectedBranchName(match?.name || 'Assigned Branch');
//       localStorage.setItem('lastSelectedBranchId', forcedBranchId);
//       return;
//     }

//     setSelectedBranchIdState(branchId);
//     localStorage.setItem('lastSelectedBranchId', branchId);

//     if (branchId === 'all') {
//       setSelectedBranchName('All Branches');
//     } else {
//       const match = availableBranches.find((b) => b._id === branchId);
//       if (match) setSelectedBranchName(match.name);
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




// import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
// import { branchService } from '../services/branchService';
// import { useAuth } from './AuthContext';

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

// const resolveBranchId = (value: unknown): string => {
//   if (!value) return '';
//   if (typeof value === 'string') return value;

//   if (typeof value === 'object' && value !== null) {
//     const obj = value as { _id?: unknown; id?: unknown };
//     if (typeof obj._id === 'string') return obj._id;
//     if (typeof obj.id === 'string') return obj.id;
//   }

//   return '';
// };

// export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const { user } = useAuth();

//   const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
//   const [selectedBranchId, setSelectedBranchIdState] = useState<string>('all');
//   const [selectedBranchName, setSelectedBranchName] = useState<string>('All Branches');
//   const [isLoading, setIsLoading] = useState(true);

//   const syncSelectedBranch = useCallback(
//     (branches: Branch[]) => {
//       const currentUserRole = String(user?.role || '').toLowerCase();
//       const userBranchId = resolveBranchId(user?.branchId);

//       // Non-admin: always locked to assigned branch
//       if (currentUserRole !== 'admin' && userBranchId) {
//         const match = branches.find((b) => String(b._id) === String(userBranchId));
//         setSelectedBranchIdState(userBranchId);
//         setSelectedBranchName(match?.name || 'Assigned Branch');
//         localStorage.setItem('lastSelectedBranchId', userBranchId);
//         return;
//       }

//       // Admin: restore last selected branch if valid
//       const lastSelected = localStorage.getItem('lastSelectedBranchId');
//       if (
//         lastSelected &&
//         lastSelected !== 'all' &&
//         branches.some((b) => String(b._id) === String(lastSelected))
//       ) {
//         const match = branches.find((b) => String(b._id) === String(lastSelected));
//         setSelectedBranchIdState(lastSelected);
//         setSelectedBranchName(match?.name || 'Selected Branch');
//         return;
//       }

//       // Admin default: first branch if available
//       if (branches.length > 0) {
//         const firstBranch = branches[0];
//         setSelectedBranchIdState(firstBranch._id);
//         setSelectedBranchName(firstBranch.name);
//         localStorage.setItem('lastSelectedBranchId', firstBranch._id);
//         return;
//       }

//       setSelectedBranchIdState('all');
//       setSelectedBranchName('All Branches');
//       localStorage.setItem('lastSelectedBranchId', 'all');
//     },
//     [user?.branchId, user?.role],
//   );

//   const refreshBranches = useCallback(async () => {
//     const token = localStorage.getItem('accessToken');

//     if (!token) {
//       setAvailableBranches([]);
//       setSelectedBranchIdState('all');
//       setSelectedBranchName('All Branches');
//       setIsLoading(false);
//       return;
//     }

//     try {
//       setIsLoading(true);

//       const branches = await branchService.getAllBranches();
//       setAvailableBranches(branches);
//       syncSelectedBranch(branches);
//     } catch (error) {
//       console.error('Failed to load branches:', error);
//       setAvailableBranches([]);
//       setSelectedBranchIdState('all');
//       setSelectedBranchName('All Branches');
//     } finally {
//       setIsLoading(false);
//     }
//   }, [syncSelectedBranch]);

//   useEffect(() => {
//     if (!user) {
//       setAvailableBranches([]);
//       setSelectedBranchIdState('all');
//       setSelectedBranchName('All Branches');
//       setIsLoading(false);
//       return;
//     }

//     refreshBranches();
//   }, [user?._id, user?.role, user?.branchId, refreshBranches]);

//   const setSelectedBranch = useCallback(
//     (branchId: string) => {
//       const currentUserRole = String(user?.role || '').toLowerCase();
//       const userBranchId = resolveBranchId(user?.branchId);

//       // Non-admin cannot switch away from assigned branch
//       if (currentUserRole !== 'admin' && userBranchId) {
//         const match = availableBranches.find((b) => String(b._id) === String(userBranchId));
//         setSelectedBranchIdState(userBranchId);
//         setSelectedBranchName(match?.name || 'Assigned Branch');
//         localStorage.setItem('lastSelectedBranchId', userBranchId);
//         return;
//       }

//       setSelectedBranchIdState(branchId);
//       localStorage.setItem('lastSelectedBranchId', branchId);

//       if (branchId === 'all') {
//         setSelectedBranchName('All Branches');
//       } else {
//         const match = availableBranches.find((b) => String(b._id) === String(branchId));
//         setSelectedBranchName(match?.name || 'Selected Branch');
//       }
//     },
//     [availableBranches, user?.branchId, user?.role],
//   );

//   const value = useMemo(
//     () => ({
//       selectedBranchId,
//       selectedBranchName,
//       availableBranches,
//       setSelectedBranch,
//       isLoading,
//       refreshBranches,
//     }),
//     [
//       selectedBranchId,
//       selectedBranchName,
//       availableBranches,
//       setSelectedBranch,
//       isLoading,
//       refreshBranches,
//     ],
//   );

//   return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
// };

// export const useBranch = () => {
//   const context = useContext(BranchContext);
//   if (!context) {
//     throw new Error('useBranch must be used within a BranchProvider');
//   }
//   return context;
// };



import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
} from 'react';

import { branchService } from '../services/branchService';
import { useAuth } from './AuthContext';


export interface Branch {
  _id: string;
  name: string;
  isActive: boolean;
  location?: string;
  city?: string;
}


interface BranchContextType {

  selectedBranchId: string;

  selectedBranchName: string;

  availableBranches: Branch[];

  setSelectedBranch: (branchId:string)=>void;

  refreshBranches:()=>Promise<void>;

  isLoading:boolean;
}


const BranchContext = createContext<BranchContextType | undefined>(undefined);



const normalizeId = (value:any):string=>{

  if(!value) return '';

  if(typeof value === 'string')
    return value;


  if(typeof value === 'object'){

    return (
      value._id ||
      value.id ||
      ''
    ).toString();

  }


  return '';

};




export const BranchProvider:React.FC<{
 children:React.ReactNode
}> = ({children})=>{


const {user}=useAuth();



const [availableBranches,setAvailableBranches]
=
useState<Branch[]>([]);



const [selectedBranchId,setSelectedBranchId]
=
useState<string>('all');



const [selectedBranchName,setSelectedBranchName]
=
useState<string>('All Branches');



const [isLoading,setIsLoading]
=
useState(true);





/**
 * Sync branch after fetching
 */
const syncBranch = useCallback(
(branches:Branch[])=>{


const role =
String(user?.role || '')
.toLowerCase();



const userBranchId =
normalizeId(user?.branchId);




/**
 * manager / waiter / staff
 * locked branch
 */

if(
role !== 'admin'
&&
userBranchId
){

const branch =
branches.find(
b=>String(b._id)
===
String(userBranchId)
);



setSelectedBranchId(userBranchId);

setSelectedBranchName(
branch?.name ||
'Assigned Branch'
);


localStorage.setItem(
'selectedBranchId',
userBranchId
);


return;

}






/**
 * admin
 * restore previous selection
 */


const saved =
localStorage.getItem(
'selectedBranchId'
);



if(
saved &&
saved !== 'all'
&&
branches.some(
b=>String(b._id)
===
String(saved)
)
){


const branch =
branches.find(
b=>String(b._id)
===
String(saved)
);


setSelectedBranchId(saved);


setSelectedBranchName(
branch?.name ||
'Selected Branch'
);


return;

}




/**
 * admin default
 */

if(branches.length){


const first =
branches[0];


setSelectedBranchId(
first._id
);


setSelectedBranchName(
first.name
);


localStorage.setItem(
'selectedBranchId',
first._id
);


return;

}





setSelectedBranchId('all');

setSelectedBranchName(
'All Branches'
);


localStorage.setItem(
'selectedBranchId',
'all'
);



},
[
user?.role,
user?.branchId
]);







/**
 * Load branches
 */
const refreshBranches =
useCallback(async()=>{


try{


setIsLoading(true);



const response =
await branchService.getAllBranches();




/**
 * support:
 * 
 * data:[]
 * 
 * OR
 * 
 * data:{branches:[]}
 */

const branches:Array<Branch> =
Array.isArray(response)
?
response
:
response?.branches || [];



setAvailableBranches(
branches
);

syncBranch(
branches
);

}
catch(error){

console.error(
'Branch loading failed',
error
);


setAvailableBranches([]);

setSelectedBranchId('all');

setSelectedBranchName(
'All Branches'
);


}
finally{

setIsLoading(false);

}

},
[syncBranch]);


useEffect(()=>{


if(!user){

setAvailableBranches([]);

setSelectedBranchId('all');

setSelectedBranchName(
'All Branches'
);


setIsLoading(false);

return;

}



refreshBranches();



},[
user?._id,
user?.role,
user?.branchId,
refreshBranches
]);



/**
 * Change branch from UI
 */
const setSelectedBranch =
useCallback(
(branchId:string)=>{


const role =
String(user?.role || '')
.toLowerCase();



const userBranchId =
normalizeId(user?.branchId);



/**
 * non admin locked
 */

if(
role !== 'admin'
&&
userBranchId
){


const branch =
availableBranches.find(
b=>String(b._id)
===
String(userBranchId)
);



setSelectedBranchId(
userBranchId
);


setSelectedBranchName(
branch?.name ||
'Assigned Branch'
);


return;

}


/**
 * admin switch
 */


setSelectedBranchId(
branchId
);



localStorage.setItem(
'selectedBranchId',
branchId
);



if(branchId==='all'){

setSelectedBranchName(
'All Branches'
);


}else{


const branch =
availableBranches.find(
b=>String(b._id)
===
String(branchId)
);



setSelectedBranchName(
branch?.name ||
'Selected Branch'
);


}

},
[
availableBranches,
user?.role,
user?.branchId
]);








const value =
useMemo(()=>({

selectedBranchId,

selectedBranchName,

availableBranches,

setSelectedBranch,

refreshBranches,

isLoading


}),[
selectedBranchId,
selectedBranchName,
availableBranches,
setSelectedBranch,
refreshBranches,
isLoading
]);






return (

<BranchContext.Provider value={value}>

{children}

</BranchContext.Provider>

);

};







export const useBranch =()=>{


const context =
useContext(
BranchContext
);


if(!context){

throw new Error(
'useBranch must be used inside BranchProvider'
);

}


return context;

};