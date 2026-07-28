import React from 'react';
import { UseQueryResult } from '@tanstack/react-query';
import { IPublicBranch } from '@/types/booking';
import { MapPin, Phone, ShieldAlert, Copy, ExternalLink, ArrowRight } from 'lucide-react';
// import { Link } from 'react-router-dom'; // Added for declarative routing
import toast from 'react-hot-toast';

interface Props {
  branchesQuery: UseQueryResult<IPublicBranch[] | any, unknown>;
}

const BranchesSection: React.FC<Props> = ({ branchesQuery }) => {
  const branches: IPublicBranch[] = Array.isArray(branchesQuery.data)
    ? branchesQuery.data
    : (branchesQuery.data && (branchesQuery.data as any).data) || [];

  const handleCopyPhone = async (e: React.MouseEvent, phone: string) => {
    e.preventDefault(); // Stop event bubbling up to the card wrapper link
    e.stopPropagation();
    
    if (!phone || phone === 'Contact available on request') {
      toast.error('No phone number available for this branch.');
      return;
    }

    try {
      await navigator.clipboard.writeText(phone);
      toast.success('Phone number copied to clipboard.');
    } catch {
      toast.error('Unable to copy phone number right now.');
    }
  };

  const handleOpenMap = (e: React.MouseEvent, branch: IPublicBranch) => {
    e.preventDefault(); // Stop event bubbling up to the card wrapper link
    e.stopPropagation();
    
    const address = branch.address || [branch.location?.address, branch.location?.city].filter(Boolean).join(', ') || branch.name;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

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
          branches.map((b) => {
            const resolvedImageSrc = 
              b.image?.url ||
              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000';
            const displayAddress = b.address || [b.location?.address, b.location?.city].filter(Boolean).join(', ') || 'Address coming soon';
            const displayPhone = b.phone || b.contact?.phone || 'Contact available on request';

            return (
              <>  
              {/* <Link 
                key={b._id} 
                to={`/branches/${b._id}`}
                className="group bg-white border border-zinc-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-zinc-200 transition-all duration-300 flex flex-col relative"
              > */}
              <div
              className="group bg-white border border-zinc-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-zinc-200 transition-all duration-300 flex flex-col relative"
              >  
                <div className="w-full h-44 overflow-hidden bg-zinc-900 relative">
                  <img
                    src={resolvedImageSrc}
                    alt={b.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/40 via-zinc-950/0 to-transparent opacity-100 transition-opacity duration-300" />
                  
                  {/* Luxury Floating Interactive Pill badge */}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 text-[10px] font-bold uppercase tracking-wider text-zinc-800 shadow-sm opacity-0 group-hover:opacity-100 transform translate-y-1 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1">
                    <span>Explore Branch</span>
                    <ArrowRight size={10} />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-zinc-800 group-hover:text-amber-600 transition-colors text-base tracking-tight leading-tight">
                      {b.name}
                    </h4>
                    <button
                      type="button"
                      onClick={(e) => handleOpenMap(e, b)}
                      className="flex items-start gap-1.5 text-zinc-500 hover:text-zinc-800 transition-colors text-left w-full relative z-10"
                    >
                      <MapPin size={14} className="text-zinc-400 shrink-0 mt-0.5" />
                      <span className="text-xs line-clamp-2 leading-normal">{displayAddress}</span>
                      <ExternalLink size={10} className="shrink-0 mt-0.5 opacity-60" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleCopyPhone(e, displayPhone)}
                    className="flex items-center gap-1.5 text-xs text-zinc-400 pt-2 border-t border-zinc-100/80 hover:text-zinc-800 transition-colors relative z-10"
                  >
                    <Phone size={12} className="text-zinc-300" />
                    <span className="truncate">{displayPhone}</span>
                    <Copy size={10} className="shrink-0 ml-auto opacity-60" />
                  </button>
                </div>
                </div>
              {/* </Link> */}
              </>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BranchesSection;