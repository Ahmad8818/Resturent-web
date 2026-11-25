// import React, { useMemo } from 'react';
// import toast from 'react-hot-toast';
// import { Link } from 'react-router-dom';
// import { useDealsMenu } from '@/hooks/useMenu';
// import { useCart } from '@/hooks/useCart';
// import { useBranch } from '@/hooks/useBranch';
// import type { IMenuItem } from '@/types/menu';
// import { ArrowBigLeft, ArrowBigRightDash, ArrowRight } from 'lucide-react';

// const getDealType = (item: IMenuItem) => {
//   if (item.tags?.includes('combo')) return 'combo';
//   return 'deal';
// };

// const getDealDisplay = (deal: IMenuItem) => {
//   const effectivePrice = deal.dealPrice ?? deal.price;
//   const savings = Math.max(0, deal.price - effectivePrice);
//   return { effectivePrice, savings };
// };

// const PromotionBanner: React.FC = () => {
//   const { data: dealsData } = useDealsMenu();
//   const { selectedBranch } = useBranch();
//   const { addItem } = useCart();

//   const availableDeals = useMemo(
//     () => (dealsData?.data?.items ?? []).filter((item) => item.isDeal && item.isAvailable),
//     [dealsData]
//   );

//   const selectedDeal = useMemo(() => {
//     const comboDeal = availableDeals.find((deal) => getDealType(deal) === 'combo');
//     return comboDeal || availableDeals[0] || null;
//   }, [availableDeals]);

//   const handleClaimDeal = () => {
//     if (!selectedDeal) return;
//     if (!selectedBranch) {
//       toast.error('Please select a branch before claiming this deal.');
//       return;
//     }

//     const display = getDealDisplay(selectedDeal);

//     addItem({
//       id: selectedDeal._id,
//       productId: selectedDeal._id,
//       name: selectedDeal.name,
//       price: display.effectivePrice,
//       image: selectedDeal.image?.url,
//       maxAvailable: selectedDeal.maxAvailable,
//       isDeal: true,
//       dealId: selectedDeal._id,
//       dealType: getDealType(selectedDeal),
//       dealName: selectedDeal.name,
//       originalPrice: selectedDeal.price,
//       discountedPrice: display.effectivePrice,
//       appliedDiscount: display.savings,
//       savings: display.savings,
//       metadata: {
//         source: 'deal',
//         dealItems: [selectedDeal.name],
//         branchName: selectedBranch.name,
//       },
//     });

//     toast.success(`${selectedDeal.name} added to cart.`);
//   };

//   const title = selectedDeal ? "Today's Promotion" : 'No active promotions';
//   const description = selectedDeal
//     ? `Save ₨${selectedDeal.price - (selectedDeal.dealPrice ?? selectedDeal.price)} on our ${getDealType(
//         selectedDeal
//       )} offer.`
//     : 'We are updating our latest promotions. Please check back soon.';

//   return (
//     <div className="bg-gradient-to-r from-amber-400 to-amber-100 rounded-2xl p-6 text-white overflow-hidden relative">
//       <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center gap-6">
//         <div>
//           <h3 className="text-2xl font-bold">{title}</h3>
//           <p className="mt-2">{description}</p>

//           {selectedDeal ? (
//             <>
//             <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
//               <div>
//                 <p className="text-sm uppercase tracking-[0.2em] text-white/80">{getDealType(selectedDeal) === 'combo' ? 'Combo Deal' : 'Special Deal'}</p>
//                 <p className="text-lg font-semibold">{selectedDeal.name}</p>
//                 <p className="text-sm text-white/90 line-clamp-2 max-w-xl">{selectedDeal.description}</p>
//               </div>

//               <div className="flex flex-wrap gap-3">
//                 <button
//                   onClick={handleClaimDeal}
//                   className="px-4 py-2 bg-white text-amber-600 rounded-lg font-semibold transition hover:bg-zinc-100"
//                 >
//                   Claim Deal
//                 </button>
//                 {/* <Link
//                   to="/deal"
//                   className="py-2 px-2  text-white font-semibold transition "
//                 >
//                   View all deals
//                 </Link> */}
//               </div>
              
//             </div>
//             <div className=' flex flex-wrap py-2 px-2'>
//                <Link
//                   to="/deal"
//                   className="py-2 px-2 flex gap-1 text-gray-800 hover:text-white font-semibold transition "
//                 >
//                   View all deals <ArrowRight className='text-white'/>
//                 </Link>
//             </div>
           
//             </>
//           ) : (
//             <div className="mt-4">
//               <button className="px-4 py-2 bg-white/80 text-amber-600 rounded-lg font-semibold cursor-not-allowed" disabled>
//                 No deals available
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="ml-auto w-40 h-40 md:w-56 md:h-56 bg-white/30 rounded-2xl flex items-center justify-center overflow-hidden">
//           <img
//             src={selectedDeal?.image?.url || 'https://images.unsplash.com/photo-1543353071-087092ec393a?auto=format&fit=crop&w=800&q=60'}
//             alt={selectedDeal?.name || 'promo'}
//             className="w-full h-full object-cover"
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PromotionBanner;


import React, { useMemo } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useDealsMenu } from '@/hooks/useMenu';
import { useCart } from '@/hooks/useCart';
import { useBranch } from '@/hooks/useBranch';
import type { IMenuItem } from '@/types/menu';
import { ArrowRight, Sparkles, ShoppingBag } from 'lucide-react';
import { isDealCurrentlyAvailable } from '@/utils/dealAvailability';
import { useDealClock } from '@/hooks/useDealClock';

const getDealType = (item: IMenuItem) => {
  if (item.tags?.includes('combo')) return 'combo';
  return 'deal';
};

const getDealDisplay = (deal: IMenuItem) => {
  const effectivePrice = deal.dealPrice ?? deal.price;
  const savings = Math.max(0, deal.price - effectivePrice);
  return { effectivePrice, savings };
};

const PromotionBanner: React.FC = () => {
  const { data: dealsData } = useDealsMenu();
  const { selectedBranch } = useBranch();
  const { addItem } = useCart();
  const now = useDealClock();

  const availableDeals = useMemo(
    () => (dealsData?.data?.items ?? []).filter((item) => isDealCurrentlyAvailable(item, now)),
    [dealsData, now]
  );

  const selectedDeal = useMemo(() => {
    const comboDeal = availableDeals.find((deal) => getDealType(deal) === 'combo');
    return comboDeal || availableDeals[0] || null;
  }, [availableDeals]);

  // Derive display values for direct UI consumption
  const display = useMemo(() => {
    if (!selectedDeal) return { effectivePrice: 0, savings: 0 };
    return getDealDisplay(selectedDeal);
  }, [selectedDeal]);

  const handleClaimDeal = async () => {
    if (!selectedDeal) return;
    if (!selectedBranch) {
      toast.error('Please select a branch before claiming this deal.');
      return;
    }

    if (!isDealCurrentlyAvailable(selectedDeal)) {
      toast.error('This deal is no longer available.');
      return;
    }

    const added = await addItem({
      id: selectedDeal._id,
      productId: selectedDeal._id,
      name: selectedDeal.name,
      price: display.effectivePrice,
      image: selectedDeal.image?.url,
      maxAvailable: selectedDeal.maxAvailable,
      isDeal: true,
      dealId: selectedDeal._id,
      dealType: getDealType(selectedDeal),
      dealName: selectedDeal.name,
      originalPrice: selectedDeal.price,
      discountedPrice: display.effectivePrice,
      appliedDiscount: display.savings,
      savings: display.savings,
      metadata: {
        source: 'deal',
        dealItems: [selectedDeal.name],
        branchName: selectedBranch.name,
      },
    });

    if (added) toast.success(`${selectedDeal.name} added to cart!`);
  };

  if (!selectedDeal) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-8 text-center text-zinc-400 shadow-lg">
        <div className="max-w-md mx-auto py-4 flex flex-col items-center gap-3">
          <Sparkles className="w-8 h-8 text-amber-500/80 animate-pulse" />
          <h3 className="text-xl font-semibold text-zinc-200">Updating Our Menu</h3>
          <p className="text-sm text-zinc-500">
            We are cooking up our next round of exclusive promotions. Check back shortly!
          </p>
        </div>
      </div>
    );
  }

  const isCombo = getDealType(selectedDeal) === 'combo';

  return (
    <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 p-6 md:p-8 text-white shadow-xl shadow-orange-500/10 transition-all duration-300 hover:shadow-orange-500/20">
      
      {/* Decorative Background Elements */}
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl transition-transform duration-500 group-hover:scale-150" />
      <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-black/10 blur-2xl" />

      <div className="relative max-w-[1200px] mx-auto flex flex-col md:flex-row items-center gap-6 lg:gap-12">
        
        {/* Left Side: Copy and Controls */}
        <div className="flex-1 space-y-4 w-full text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md text-white border border-white/10 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
              {isCombo ? 'Combo Deal' : 'Limited Special'}
            </span>
            {display.savings > 0 && (
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500 text-white shadow-sm animate-bounce">
                Save ₨{display.savings}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl md:text-3xl font-black tracking-tight drop-shadow-sm">
              {selectedDeal.name}
            </h3>
            <p className="text-sm md:text-base text-white/90 font-medium line-clamp-2 max-w-2xl">
              {selectedDeal.description || `Grab this exclusive ${getDealType(selectedDeal)} package deal before it expires.`}
            </p>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-3xl md:text-4xl font-extrabold tracking-tight">
              ₨{display.effectivePrice}
            </span>
            {display.savings > 0 && (
              <span className="text-lg text-white/60 line-through font-medium">
                ₨{selectedDeal.price}
              </span>
            )}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => { void handleClaimDeal(); }}
              disabled={!isDealCurrentlyAvailable(selectedDeal, now)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-orange-600 rounded-xl font-bold shadow-md hover:shadow-lg transition-all duration-200 transform active:scale-95 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              Claim This Deal
            </button>
            
            <Link
              to="/deal"
              className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-white font-semibold transition-all duration-200 bg-white/0 hover:bg-white/10"
            >
              View all deals 
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Right Side: Media Spotlight */}
        <div className="relative shrink-0 w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20 p-2 shadow-inner group-hover:rotate-1 transition-transform duration-300">
          <img
            src={selectedDeal.image?.url || 'https://images.unsplash.com/photo-1543353071-087092ec393a?auto=format&fit=crop&w=800&q=60'}
            alt={selectedDeal.name}
            className="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
          />
        </div>

      </div>
    </div>
  );
};

export default PromotionBanner;
