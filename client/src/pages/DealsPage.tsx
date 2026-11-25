import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Star, Tag, Utensils, Percent, Gift, Clock,
  ArrowRight, Loader2, Sparkles, ShoppingBag, AlertCircle, CheckCircle2, Phone, Copy, ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useBranch } from '@/hooks/useBranch';
import { useCart } from '@/hooks/useCart';
import { useDealsMenu } from '@/hooks/useMenu';
import { useBranches } from '@/hooks/useBooking';
import type { IMenuItem } from '@/types/menu';
import type { IPublicBranch } from '@/types/booking';
import { FloatingCart } from '@/components/menu';
import { isDealCurrentlyAvailable } from '@/utils/dealAvailability';
import { useDealClock } from '@/hooks/useDealClock';

const DEAL_CATEGORIES = [
  { id: 'all', label: 'All Deals', icon: Tag },
  { id: 'featured', label: 'Featured', icon: Sparkles },
  { id: 'combo', label: 'Combos', icon: Utensils },
  { id: 'discount', label: 'Discounts', icon: Percent },
  { id: 'bogo', label: 'BOGO', icon: Gift },
];

const formatMoney = (value: number) => `₨${value.toFixed(0)}`;

const getDealBadge = (item: IMenuItem) => {
  if (item.tags?.includes('combo')) return 'Combo';
  if (item.tags?.includes('bogo')) return 'BOGO';
  if (item.tags?.includes('limited')) return 'Limited';
  return 'Deal';
};

const getDealType = (item: IMenuItem) => {
  if (item.tags?.includes('combo')) return 'combo';
  if (item.tags?.includes('bogo')) return 'bogo';
  if (item.tags?.includes('limited')) return 'limited';
  return 'discount';
};

const getDealDisplay = (item: IMenuItem) => {
  const effectivePrice = item.dealPrice ?? item.price;
  const savings = Math.max(item.price - effectivePrice, 0);
  const discountPercent = item.price > effectivePrice
    ? Math.round(((item.price - effectivePrice) / item.price) * 100)
    : 0;

  return {
    effectivePrice,
    savings,
    discountPercent,
    badge: getDealBadge(item),
    type: getDealType(item),
  };
};

const CompactDealCard = ({ deal, onClaim, onViewDetails }: { deal: IMenuItem; onClaim: (deal: IMenuItem) => void; onViewDetails: (deal: IMenuItem) => void }) => {
  const details = getDealDisplay(deal);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm hover:shadow-md hover:border-amber-200 transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative h-32 sm:h-40 w-full bg-zinc-100 overflow-hidden">
        <img src={deal.image?.url || ''} alt={deal.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
        <div className="absolute top-2 left-2">
          <span className="bg-amber-500 text-white text-[9px] sm:text-[10px] font-black tracking-wider uppercase px-2 py-1 rounded-md shadow-sm">
            {details.badge}
          </span>
        </div>
        {details.discountPercent > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-[9px] sm:text-[10px] font-black tracking-wider uppercase px-2 py-1 rounded-md shadow-sm">
            -{details.discountPercent}%
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2 gap-2">
          <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 flex items-center gap-1.5 line-clamp-1">
            <MapPin size={10} className="shrink-0" />
            <span>{deal.name}</span>
          </span>
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-zinc-700 shrink-0">
            <div className="flex items-center gap-0.5">
              <Star size={10} className="text-amber-400 fill-amber-400" />
              <span>{deal.averageRating?.toFixed(1) || '0.0'}</span>
            </div>
            <span className="text-zinc-500">({deal.ratingsQuantity ?? 0})</span>
          </div>
        </div>
        <h3 className="text-sm sm:text-base font-bold text-zinc-900 leading-tight mb-1 line-clamp-2 group-hover:text-amber-600 transition-colors">
          {deal.name}
        </h3>
        <p className="text-[10px] sm:text-xs text-zinc-500 line-clamp-2 mb-3">{deal.description}</p>
        <div className="mt-auto pt-3 border-t border-zinc-100 space-y-2">
          <div className="flex items-center justify-between text-[10px] sm:text-xs">
            <span className="text-zinc-400 uppercase tracking-wide font-semibold">Save</span>
            <span className="font-bold text-green-600">{formatMoney(details.savings)}</span>
          </div>
          <div className="flex items-center justify-between text-[10px] sm:text-xs">
            <span className="text-zinc-400 uppercase tracking-wide font-semibold">Now</span>
            <span className="font-bold text-zinc-900">{formatMoney(details.effectivePrice)}</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button onClick={() => onViewDetails(deal)} className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors">
              Details
            </button>
            <button onClick={() => onClaim(deal)} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors">
              Claim
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SleekFeaturedBanner = () => (
  <section className="py-6">
    <div className="relative bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 shadow-xl group flex flex-col md:flex-row h-auto md:h-64">
      <div className="p-6 md:p-8 flex-1 flex flex-col justify-center relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-1 bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-black uppercase rounded">Limited Time</span>
          <span className="text-xs text-zinc-400 font-mono">Branch-scoped offers only</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-heading font-black text-white mb-2 leading-tight">Fresh deals for your selected branch</h2>
        <p className="text-sm text-zinc-400 mb-6 max-w-md line-clamp-2">Claim eligible deals directly from the menu and add them to your order with the same cart flow as standard items.</p>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-3 py-2 text-xs font-semibold text-zinc-200">
            <Sparkles size={14} /> Live from the restaurant API
          </div>
        </div>
      </div>
      <div className="relative h-48 md:h-full w-full md:w-5/12 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-zinc-950 via-zinc-950/40 to-transparent z-10" />
        <img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800" alt="Fresh deals" className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" />
      </div>
    </div>
  </section>
);

const BranchLocationsSection = ({ branches }: { branches: IPublicBranch[] }) => {
  const handleCopyPhone = async (phone: string) => {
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

  const handleOpenMap = (branch: IPublicBranch) => {
    const address = branch.address || [branch.location?.address, branch.location?.city].filter(Boolean).join(', ') || branch.name;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="py-12 border-t border-zinc-100 mt-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-heading font-black text-zinc-900">Participating Branches</h2>
          <p className="text-zinc-500 text-sm mt-1">Offers are scoped to the selected branch.</p>
        </div>
        <button className="hidden sm:flex items-center text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
          View All Map <ArrowRight size={16} className="ml-1" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {branches.map((branch) => {
          const displayAddress = branch.address || [branch.location?.address, branch.location?.city].filter(Boolean).join(', ') || 'Address coming soon';
          const displayPhone = branch.phone || branch.contact?.phone || 'Contact available on request';

          return (
            <div key={branch._id} className="group bg-zinc-50/50 border border-zinc-200 hover:border-amber-300 rounded-2xl p-4 flex flex-row sm:flex-col items-center sm:text-center gap-4 transition-all">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full overflow-hidden border-2 border-white shadow-sm">
                <img src={branch.image?.url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=300'} alt={branch.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col sm:items-center">
                <h4 className="text-sm font-bold text-zinc-900 truncate w-full">{branch.name}</h4>
                <button
                  type="button"
                  onClick={() => handleOpenMap(branch)}
                  className="flex items-center gap-1 text-[11px] text-zinc-500 mt-0.5 mb-1 hover:text-amber-600 transition-colors text-left"
                >
                  <MapPin size={12} className="shrink-0" />
                  <span className="truncate">{displayAddress}</span>
                  <ExternalLink size={10} className="shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyPhone(displayPhone)}
                  className="flex items-center gap-1 text-[11px] text-zinc-500 mb-2 hover:text-amber-600 transition-colors text-left"
                >
                  <Phone size={12} className="shrink-0" />
                  <span className="truncate">{displayPhone}</span>
                  <Copy size={10} className="shrink-0" />
                </button>
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50">
                  <Tag size={10} /> Live branch data
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default function DealsPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState<IMenuItem | null>(null);
  const { selectedBranch } = useBranch();
  const { addItem } = useCart();
  const { data: dealsData, isLoading, isError } = useDealsMenu();
  const { data: branches = [] } = useBranches();
  const {items:cartitems} = useCart();
  const now = useDealClock();

  const availableDeals = useMemo(() => {
    const items = dealsData?.data?.items ?? [];
    return items.filter((item) => isDealCurrentlyAvailable(item, now));
  }, [dealsData, now]);

  const filteredDeals = useMemo(() => {
    if (activeCategory === 'all') return availableDeals;
    if (activeCategory === 'featured') return availableDeals.filter((item) => item.featured);
    return availableDeals.filter((item) => getDealType(item) === activeCategory);
  }, [activeCategory, availableDeals]);

  const handleClaimDeal = async (deal: IMenuItem) => {
    if (!selectedBranch) {
      toast.error('Please select a branch before claiming a deal.');
      return;
    }

    if (!isDealCurrentlyAvailable(deal)) {
      toast.error('This deal is no longer available.');
      return;
    }

    const display = getDealDisplay(deal);
    const added = await addItem({
      id: deal._id,
      productId: deal._id,
      name: deal.name,
      price: display.effectivePrice,
      image: deal.image?.url,
      maxAvailable: deal.maxAvailable,
      isDeal: true,
      dealId: deal._id,
      dealType: getDealType(deal),
      dealName: deal.name,
      originalPrice: deal.price,
      discountedPrice: display.effectivePrice,
      appliedDiscount: display.savings,
      savings: display.savings,
      metadata: {
        source: 'deal',
        dealItems: [deal.name],
        branchName: selectedBranch.name,
      },
    });

    if (added) toast.success(`${deal.name} added to your cart.`, { id: `deal-${deal._id}` });
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-amber-200">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-zinc-100 h-16 flex items-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold">D</div>
            <span className="font-heading font-bold text-xl tracking-tight">DinOra Deals</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-600">
            <ShoppingBag size={14} className="text-amber-500" />
            {selectedBranch ? selectedBranch.name : 'Select a branch'}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SleekFeaturedBanner />

        <div className="flex overflow-x-auto hide-scrollbar gap-2 py-6 border-b border-zinc-50">
          {DEAL_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap flex items-center gap-1.5 px-4 py-2 rounded-full font-semibold text-xs transition-all ${isActive ? 'bg-zinc-900 text-white shadow-md' : 'bg-zinc-50 text-zinc-600 border border-zinc-200 hover:border-amber-300 hover:bg-amber-50'}`}
              >
                <Icon size={14} className={isActive ? 'text-white' : 'text-zinc-400'} />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 mb-4">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-zinc-900 mb-4">Available Offers</h2>

          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <div className="flex items-center gap-2 text-amber-500 font-semibold text-sm">
                <Loader2 className="animate-spin" size={20} /> Loading deals...
              </div>
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5" />
              We couldn’t load the latest deals right now. Please refresh or try again shortly.
            </div>
          )}

          {!isLoading && !isError && filteredDeals.length === 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center text-zinc-500">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                <Clock size={20} />
              </div>
              <p className="font-semibold text-zinc-700">No active deals are available right now.</p>
              <p className="mt-1 text-sm">Try switching branches or come back later for fresh offers.</p>
            </div>
          )}

          {!isLoading && !isError && filteredDeals.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              <AnimatePresence mode="popLayout">
                {filteredDeals.map((deal) => (
                  <CompactDealCard key={deal._id} deal={deal} onClaim={handleClaimDeal} onViewDetails={setSelectedDeal} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        <BranchLocationsSection branches={branches} />
      </main>

      <AnimatePresence>
        {selectedDeal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 px-4 py-8">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="w-full max-w-2xl rounded-[28px] bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-500">Deal details</p>
                  <h3 className="mt-1 text-2xl font-heading font-black text-zinc-900">{selectedDeal.name}</h3>
                </div>
                <button onClick={() => setSelectedDeal(null)} className="rounded-full bg-zinc-100 p-2 text-zinc-500 hover:bg-zinc-200">
                  <Tag size={18} />
                </button>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
                <div className="overflow-hidden rounded-2xl bg-zinc-100">
                  <img src={selectedDeal.image?.url || ''} alt={selectedDeal.name} className="h-56 w-full object-cover" />
                </div>
                <div className="space-y-3 text-sm text-zinc-600">
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Branch</p>
                    <p className="mt-1 font-semibold text-zinc-900">{selectedBranch?.name || 'Selected branch'}</p>
                  </div>
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Discount</p>
                    <p className="mt-1 font-semibold text-green-600">{formatMoney(getDealDisplay(selectedDeal).savings)} off</p>
                  </div>
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Availability</p>
                    <p className="mt-1 font-semibold text-zinc-900">{selectedDeal.isAvailable ? 'Available now' : 'Unavailable'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
                <p className="font-semibold text-zinc-900">Included item</p>
                <p className="mt-1">{selectedDeal.name}</p>
                <p className="mt-3 leading-6">{selectedDeal.description}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 font-semibold text-amber-700">
                  <CheckCircle2 size={14} /> {getDealBadge(selectedDeal)}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-700">
                  <Clock size={14} /> Valid for this branch
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-700">
                  <Tag size={14} /> {selectedDeal.maxAvailable ? `${selectedDeal.maxAvailable} left` : 'Limited stock'}
                </span>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button onClick={() => setSelectedDeal(null)} className="rounded-2xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100">
                  Close
                </button>
                <button
                  onClick={() => { void handleClaimDeal(selectedDeal); setSelectedDeal(null); }}
                  disabled={!isDealCurrentlyAvailable(selectedDeal, now)}
                  className="rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Claim deal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <FloatingCart items={cartitems} />
    </div>
  );
}