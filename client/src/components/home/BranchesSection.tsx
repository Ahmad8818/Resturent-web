// import React from 'react';
// import { UseQueryResult } from '@tanstack/react-query';
// import { IBranch } from '@/types/booking';
// import restaurent from '../../assets/restaurant-look.jpg'
// import restaurant2 from '../../assets/restaurant-2.jpg'
// interface Props {
//   branchesQuery: UseQueryResult<IBranch[], unknown>;
// }

// const BranchesSection: React.FC<Props> = ({ branchesQuery }) => {
    
//   const branches = Array.isArray(branchesQuery.data)
//     ? branchesQuery.data
//     : (branchesQuery.data && (branchesQuery.data as any).data) || [];

//   return (
//     <div>
//       <h3 className="text-xl font-bold text-gray-900 mb-6">Nearby Branches</h3>
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//         {branchesQuery.isLoading ? (
//           [...Array(3)].map((_, i) => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)
//         ) : branchesQuery.isError ? (
//           <div className="col-span-full text-center text-red-500">Failed to load branches.</div>
//         ) : branches.length === 0 ? (
//           <div className="col-span-full text-center text-gray-500">No branches found.</div>
//         ) : (
//           branches.map(b => (
//             <div key={b._id} className="bg-white rounded-2xl p-0 overflow-hidden shadow-sm">
//               <div className="w-full h-40 overflow-hidden">
//                 <img
//                   src={
//                     // Use a branch-specific photo if available, otherwise fall back to Unsplash restaurant image
//                     // (b as any).image?.url ||
//                     //  'https://unsplash.com/photos/a-room-with-tables-and-chairs-e4B5AvA7Jqo'
//                     restaurent
//                   }
//                   alt={b.name}
//                   className="w-full h-full object-cover"
//                   loading="lazy"
//                 />
//               </div>
//               <div className="p-4">
//                 <div className="font-semibold text-gray-800">{b.name}</div>
//                 <div className="text-sm text-gray-500">{b.location?.address}</div>
//               </div>
//             </div>
//           ))
//         )}
//       </div>
//     </div>
//   );
// };

// export default BranchesSection;



import React from 'react';
import { UseQueryResult } from '@tanstack/react-query';
import { IBranch } from '@/types/booking';
import { MapPin, Phone, ShieldAlert } from 'lucide-react';
import restaurant1 from '../../assets/restaurant-look.jpg';
import restaurant2 from '../../assets/restaurant-2.jpg';

interface Props {
  // Keeping this flexible for your backend API payloads
  branchesQuery: UseQueryResult<IBranch[] | any, unknown>;
}

// 1. Maintain a clean, typed array of your local asset fallback pool
const FALLBACK_IMAGES: string[] = [restaurant1, restaurant2];

const BranchesSection: React.FC<Props> = ({ branchesQuery }) => {
  // Safely normalize raw list arrays across nested axios/react-query shapes
  const branches: IBranch[] = Array.isArray(branchesQuery.data)
    ? branchesQuery.data
    : (branchesQuery.data && (branchesQuery.data as any).data) || [];

  return (
    <div className="space-y-6 pb-15">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-heading font-bold text-zinc-900 tracking-tight">
          Nearby Branches
        </h3>
        <span className="text-xs font-semibold text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-full border border-zinc-200/60">
          {branchesQuery.isLoading ? 'Locating...' : `${branches.length} Available`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {branchesQuery.isLoading ? (
          /* Premium Skeleton Loader State */
          [...Array(3)].map((_, i) => (
            <div key={i} className="border border-zinc-100 rounded-2xl overflow-hidden shadow-sm bg-white space-y-4 p-0">
              <div className="h-44 bg-zinc-100 animate-pulse w-full" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-zinc-200 rounded-md w-3/4 animate-pulse" />
                <div className="h-3 bg-zinc-100 rounded-md w-1/2 animate-pulse" />
              </div>
            </div>
          ))
        ) : branchesQuery.isError ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 border border-dashed border-red-200 bg-red-50/50 rounded-2xl text-red-600 gap-2">
            <ShieldAlert size={24} />
            <p className="text-sm font-medium">Failed to load nearby branches.</p>
          </div>
        ) : branches.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 border border-dashed border-zinc-200 bg-zinc-50/50 rounded-2xl text-zinc-500">
            <MapPin size={24} className="text-zinc-400 mb-2" />
            <p className="text-sm font-medium">No branches found in your area.</p>
          </div>
        ) : (
          branches.map((b, index) => {
            // High-End Image Resolution Logic
            // 1. Checks backend production URL target
            // 2. Alternates cleanly across local imports using mod math to eliminate uniformity
            // 3. Ultra safe backup string vector address
            const resolvedImageSrc = 
              (b as any).image?.url || 
              FALLBACK_IMAGES[index % FALLBACK_IMAGES.length] || 
              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000';

            return (
              <div 
                key={b._id} 
                className="group bg-white border border-zinc-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
              >
                {/* Image Frame Container */}
                <div className="w-full h-44 overflow-hidden bg-zinc-900 relative">
                  <img
                    src={resolvedImageSrc}
                    alt={b.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Content Details Block */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-zinc-800 group-hover:text-primary transition-colors text-base tracking-tight leading-tight">
                      {b.name}
                    </h4>
                    {b.location?.address && (
                      <div className="flex items-start gap-1.5 text-zinc-500">
                        <MapPin size={14} className="text-zinc-400 shrink-0 mt-0.5" />
                        <span className="text-xs line-clamp-2 leading-normal">
                          {b.location.address}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Flexible placeholder rendering logic if your interface scheme uses phone profiles */}
                  {(b as any).phone && (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400 pt-1 border-t border-zinc-50">
                      <Phone size={12} className="text-zinc-300" />
                      <span>{(b as any).phone}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BranchesSection;