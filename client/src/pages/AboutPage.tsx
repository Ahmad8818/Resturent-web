
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiClock, FiPhone, FiMail, FiMapPin, FiUsers, FiCopy, FiCheck, 
  FiExternalLink, FiShare2, FiNavigation, FiChevronRight,
  FiAward, FiShield, FiSmile, FiCoffee, FiAlertTriangle, FiRefreshCw
} from 'react-icons/fi';
import { useBranch } from '@/hooks/useBranch';
import { branchService } from '@/services/booking.service';
import { IBranch, IPublicBranch } from '@/types/booking';
import { FaWhatsapp } from 'react-icons/fa';
// ----------------------------------------------------------------------
// TYPES & INTERFACES
// ----------------------------------------------------------------------
export interface OperatingHours {
  monday: string;    // e.g., "10:00 AM - 11:00 PM"
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface BranchLocation {
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  zipcode: string;
}

export interface Branch {
  id: string;
  name: string;
  description: string;
  image: string;
  phone: string;
  email: string;
  capacity: number;
  operatingHours: OperatingHours;
  location: BranchLocation;
}

interface BranchAboutPageProps {
  branchId?: string;
  data?: Branch | null;
  isLoading: boolean;
  isError: boolean;
  refetch?: () => void | Promise<unknown>;
}

// ----------------------------------------------------------------------
// SPRING ANIMATION CONFIGS (Apple/Linear Style)
// ----------------------------------------------------------------------
// const fSpring = { type: "spring", stiffness: 100, damping: 18 };
// const fFadeInUp = {
//   hidden: { opacity: 0, y: 20 },
//   visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
// };
// const fStagger = {
//   visible: { transition: { staggerChildren: 0.05 } }
// };

import { Variants } from 'framer-motion'; // Ensure Variants is imported
import { Link } from 'react-router-dom';

// ----------------------------------------------------------------------
// SPRING ANIMATION CONFIGS (Apple/Linear Style)
// ----------------------------------------------------------------------
const fFadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6, 
      ease: [0.16, 1, 0.3, 1] as const // <--- Added 'as const' here
    } 
  }
};

const fStagger: Variants = {
  visible: { 
    transition: { staggerChildren: 0.05 } 
  }
};

const buildOperatingHours = (hours?: IBranch['operatingHours'] | IPublicBranch['operatingHours']): OperatingHours => {
  const fallback: OperatingHours = {
    monday: 'Closed',
    tuesday: 'Closed',
    wednesday: 'Closed',
    thursday: 'Closed',
    friday: 'Closed',
    saturday: 'Closed',
    sunday: 'Closed',
  };

  if (!hours?.length) return fallback;

  const dayNames: Array<keyof OperatingHours> = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  return hours.reduce((acc, slot) => {
    const dayName = dayNames[slot.dayOfWeek ?? 0];
    if (dayName) {
      acc[dayName] = slot.openTime && slot.closeTime ? `${slot.openTime} - ${slot.closeTime}` : 'Closed';
    }
    return acc;
  }, fallback);
};

const mapBranchToViewModel = (branch?: IBranch | IPublicBranch | null): Branch | null => {
  if (!branch) return null;

  return {
    id: branch._id,
    name: branch.name,
    description: branch.description || branch.location?.address || 'A premium branch experience crafted for memorable visits.',
    image: branch.image?.url || '',
    phone: branch.contact?.phone || '',
    email: branch.contact?.email || '',
    capacity: 80,
    operatingHours: buildOperatingHours(branch.operatingHours),
    location: {
      address: branch.location?.address || 'Address will be updated soon.',
      city: branch.location?.city || 'N/A',
      latitude: branch.location?.latitude || 0,
      longitude: branch.location?.longitude || 0,
      zipcode: branch.location?.zipCode || '',
    },
  };
};

// ----------------------------------------------------------------------
// UTILITY FUNCTIONS (Time & Copy Handlers)
// ----------------------------------------------------------------------
const checkIsOpen = (hoursStr: string): { isOpen: boolean; text: string } => {
  try {
    if (!hoursStr || hoursStr.toLowerCase() === 'closed') return { isOpen: false, text: 'Closed' };
    const parts = hoursStr.split('-');
    if (parts.length !== 2) return { isOpen: false, text: 'Closed' };

    const parseTime = (tStr: string) => {
      const [time, modifier] = tStr.trim().split(' ');
      const [hour, minutes] = time.split(':').map(Number);
      let hours = hour;
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;
      const d = new Date();
      d.setHours(hours, minutes || 0, 0, 0);
      return d;
    };

    const now = new Date();
    const start = parseTime(parts[0]);
    const end = parseTime(parts[1]);

    if (end < start) { // Handles overnight schedules
      end.setDate(end.getDate() + 1);
    }

    const isOpen = now >= start && now <= end;
    return { isOpen, text: isOpen ? 'Open Now' : 'Closed' };
  } catch {
    return { isOpen: false, text: 'Closed' };
  }
};

// Custom Mini Notification / Toast manager inside component to avoid external dependency issues
const CustomToast = ({ message }: { message: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 30, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 20, scale: 0.9 }}
    className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#F59E0B] text-[#111111] px-4 py-3 rounded-xl font-medium shadow-[0_8px_30px_rgb(245,158,11,0.3)] backdrop-blur-md border border-white/20"
  >
    <FiCheck className="w-4 h-4 stroke-[3]" />
    <span className="text-sm tracking-tight">{message}</span>
  </motion.div>
);

// ----------------------------------------------------------------------
// MAIN CONTAINER COMPONENT
// ----------------------------------------------------------------------
export function AboutPage() {
  const { selectedBranch, isBranchHydrated } = useBranch();
  const branchId = selectedBranch?._id || '';

  const { data: branchDetails, isLoading, isError, refetch } = useQuery({
    queryKey: ['branch-about', branchId],
    queryFn: () => branchService.getBranchById(branchId),
    enabled: Boolean(branchId),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const viewData = useMemo(() => mapBranchToViewModel(branchDetails ?? selectedBranch ?? null), [branchDetails, selectedBranch]);

  if (!branchId && isBranchHydrated) {
    return <NoBranchState />;
  }

  return (
    <BranchAboutPage
      branchId={branchId}
      data={viewData}
      isLoading={Boolean(branchId) && (isLoading && !viewData)}
      isError={Boolean(branchId) && (isError || (!viewData && !isLoading))}
      refetch={refetch}
    />
  );
}

export default function BranchAboutPage({ data, isLoading, isError, refetch }: BranchAboutPageProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const currentDay = useMemo(() => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()] as keyof OperatingHours;
  }, []);

  const branchStatus = useMemo(() => {
    if (!data?.operatingHours) return { isOpen: false, text: 'Closed' };
    const todayHours = data.operatingHours[currentDay];
    return checkIsOpen(todayHours);
  }, [data, currentDay]);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !data) return <ErrorState refetch={refetch} />;

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-[#F59E0B]/30 selection:text-[#FBBF24] font-sans antialiased relative overflow-x-hidden">
      {/* Background Ambient Textures */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#F59E0B]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40vh] right-10 w-[600px] h-[600px] bg-amber-500/[0.03] rounded-full blur-[150px] pointer-events-none" />

      {/* Global Interactive Notification HUD */}
      <AnimatePresence>
        {toastMessage && <CustomToast message={toastMessage} />}
      </AnimatePresence>

      {/* 1. Hero Section */}
      <AboutHero data={data} branchStatus={branchStatus} showToast={showToast} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 -mt-24 sm:-mt-20 pb-24 space-y-32">
        
        {/* 2. Quick Information Strip */}
        <QuickInfoStrip data={data} currentDay={currentDay} showToast={showToast} />

        {/* 3. About Restaurant Details */}
        <AboutSection data={data} />

        {/* 4. Why Visit Us Section */}
        <WhyVisitUs />

        {/* 5 & 7 & 8. Integrated Live Location, Operating Hours & Capacity Suite */}
        <LiveLocationSuite data={data} currentDay={currentDay} branchStatus={branchStatus} showToast={showToast} />

        {/* 6. Contact Grid Section */}
        <ContactCards sectionData={data} showToast={showToast} />

        {/* 9. Customer Experience Timeline */}
        <ExperienceTimeline />

        {/* 10. Final Call To Action */}
        <CTASection data={data} />
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// SUB-COMPONENTS
// ----------------------------------------------------------------------

/* --- 1. HERO SECTION --- */
function AboutHero({ data, branchStatus, showToast }: { 
  data: Branch; branchStatus: { isOpen: boolean; text: string }; showToast: (m: string) => void 
}) {
  const shareBranch = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: data.name, text: data.description, url: window.location.href });
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) showToast('Unable to share this branch.');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard");
    }
  };

  return (
    <section className="relative  h-[85vh] w-full overflow-hidden flex items-center justify-center">
      {/* Image & Overlay Layer */}
      <div className="absolute inset-0">
        <motion.img 
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          src={data.image || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1920&q=80"} 
          alt={data.name}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/80 via-transparent to-transparent" />
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-20 flex flex-col justify-end h-full pb-32">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fStagger}
          className="max-w-3xl space-y-6"
        >
          {/* Badge & Status System */}
          <motion.div variants={fFadeInUp} className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Flagship Branch
            </span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide backdrop-blur-md border ${
              branchStatus.isOpen 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${branchStatus.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
              {branchStatus.text}
            </span>
          </motion.div>

          {/* Premium Typography Brand Headers */}
          <motion.h1 variants={fFadeInUp} className="text-4xl sm:text-6xl font-serif tracking-tight text-white leading-[1.1]">
            Welcome to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-amber-400">
              {data.name}
            </span>
          </motion.h1>

          {/* <motion.p variants={fFadeInUp} className="text-base sm:text-lg text-neutral-300 font-sans tracking-wide leading-relaxed max-w-2xl">
            {data.description || "Indulge in a premium culinary framework. Seamless operational design meets curated global flavors within an architecture built intentionally for unforgettable moments."}
          </motion.p> */}

          {/* Action Row */}
          <motion.div variants={fFadeInUp} className="flex flex-wrap items-center gap-4 pt-4">
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${data.location.latitude},${data.location.longitude}`}
              target="_blank" 
              rel="noreferrer"
              className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#FBBF24] text-[#111111] px-6 py-3 rounded-xl font-semibold shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <FiNavigation className="w-4 h-4 transition-transform group-hover:rotate-12" />
              <span>Get Directions</span>
            </a>

            {/* <a 
              href={`tel:${data.phone}`}
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 hover:border-white/20 text-white px-5 py-3 rounded-xl font-medium transition-all duration-300"
            >
              <FiPhone className="w-4 h-4 text-amber-400" />
              <span>Call Now</span>
            </a> */}

            <a 
  href={`https://wa.me/${data.phone.replace(/[^0-9]/g, '')}`}
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 hover:border-white/20 text-white px-5 py-3 rounded-xl font-medium transition-all duration-300"
>
  <FaWhatsapp className="w-4 h-4 text-emerald-400" />
  <span>WhatsApp Us</span>
</a>

            <div className="flex items-center gap-2 ml-0 sm:ml-2">
              <button 
                onClick={shareBranch}
                className="p-3 bg-neutral-900/60 hover:bg-neutral-800 backdrop-blur-md border border-white/5 rounded-xl text-neutral-300 hover:text-white transition-all duration-200"
                aria-label="Share branch data"
              >
                <FiShare2 className="w-4 h-4" />
              </button>
              {/* <button 
                onClick={() => {
                  setIsFavorited(!isFavorited);
                  showToast(!isFavorited ? "Added to favorites" : "Removed from favorites");
                }}
                className={`p-3 bg-neutral-900/60 hover:bg-neutral-800 backdrop-blur-md border border-white/5 rounded-xl transition-all duration-200 ${isFavorited ? 'text-rose-500 border-rose-500/20' : 'text-neutral-300 hover:text-white'}`}
                aria-label="Add to favorites"
              >
                <FiHeart className="w-4 h-4" fill={isFavorited ? "currentColor" : "none"} />
              </button> */}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* --- 2. QUICK INFORMATION STRIP --- */
function QuickInfoStrip({ data, currentDay, showToast }: { 
  data: Branch; currentDay: keyof OperatingHours; showToast: (m: string) => void 
}) {
  const items = [
    { icon: <FiUsers className="w-5 h-5" />, title: "Capacity", value: `${data.capacity} guests`, action: null },
    { icon: <FiMapPin className="w-5 h-5" />, title: "City Region", value: data.location.city, action: null },
    { 
      icon: <FiPhone className="w-5 h-5" />, 
      title: "Direct Phone", 
      value: data.phone, 
      action: () => {
        navigator.clipboard.writeText(data.phone);
        showToast("Phone number copied");
      }
    },
    { 
      icon: <FiMail className="w-5 h-5" />, 
      title: "Operational Email", 
      value: data.email, 
      action: () => {
        navigator.clipboard.writeText(data.email);
        showToast("Email address copied");
      }
    },
    { icon: <FiClock className="w-5 h-5" />, title: "Today's Hours", value: data.operatingHours[currentDay], action: null },
  ];

  return (
    <div className="relative z-20">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-gradient-to-r from-white/5 via-white/10 to-white/5 p-[1px] rounded-2xl backdrop-blur-xl overflow-hidden bg-neutral-900/40 shadow-2xl">
        {items.map((item, index) => (
          <div 
            key={index} 
            onClick={item.action || undefined}
            className={`p-6 bg-[#151515]/90 flex flex-col justify-between space-y-4 hover:bg-neutral-900/60 transition-all duration-300 ${item.action ? 'cursor-pointer group' : ''} ${index === 4 ? 'col-span-2 md:col-span-1' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-neutral-800/80 rounded-xl border border-white/5 text-amber-400 group-hover:scale-105 transition-transform duration-300">
                {item.icon}
              </div>
              {item.action && (
                <FiCopy className="w-3.5 h-3.5 text-neutral-500 group-hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-all duration-200" />
              )}
            </div>
            <div>
              <p className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">{item.title}</p>
              <p className="text-sm font-medium text-white tracking-wide truncate mt-0.5">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- 3. ABOUT RESTAURANT (Split Layout) --- */
function AboutSection({ data }: { data: Branch }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">The Core Architecture</p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-white">About This Space</h2>
        </div>
        <div className="w-12 h-[2px] bg-amber-500" />
        <p className="text-neutral-300 leading-relaxed font-sans tracking-wide">
          {data.description || "Our Downtown flagship ecosystem redefines standard dining logistics. Driven by an elite culinary collective, the space creates an exceptional interface between local organic production elements and premium hospitality standards."}
        </p>
        
        {/* Apple/Stripe Styled Quote Callout */}
        <div className="border-l-2 border-amber-500/40 pl-4 py-1 bg-gradient-to-r from-amber-500/[0.02] to-transparent">
          <p className="italic text-sm text-neutral-400 leading-relaxed font-serif">
            "A magnificent convergence of culinary aesthetic precision, premium ingredient integration, and architectural intelligence."
          </p>
          <p className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold mt-2">— Executive Culinary Lead</p>
        </div>
      </div>

      <div className="lg:col-span-7 relative group">
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-500/10 to-transparent blur-xl opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/5 bg-neutral-900">
          <img 
            src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80" 
            alt="Interior Ambiance Layout" 
            className="w-full h-full object-cover transform scale-100 group-hover:scale-102 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-6 right-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs tracking-wide text-neutral-300 font-medium">
            ✨ Immersive Fine Dining Concept
          </div>
        </div>
      </div>
    </section>
  );
}

/* --- 4. WHY VISIT US (Premium Grid Feature Structure) --- */
function WhyVisitUs() {
  const features = [
    { icon: <FiAward className="w-5 h-5" />, title: "Expert Artisanal Chefs", desc: "Our culinary masterminds possess decades of combined high-end international experience." },
    { icon: <FiShield className="w-5 h-5" />, title: "Agrade Fresh Logistics", desc: "Rigorous farm-to-table direct sourcing frameworks optimized for absolute nutritional fidelity." },
    { icon: <FiSmile className="w-5 h-5" />, title: "Premium VIP Care", desc: "Conscious, high-level hospitality optimized to curate personalized guest experience matrices." },
    { icon: <FiCoffee className="w-5 h-5" />, title: "Luxurious Atmosphere", desc: "A customized spatial interior strategy blending dark elements with warm amber lighting optics." },
  ];

  return (
    <section className="space-y-12">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">The Dining Value Architecture</p>
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-white">Why Visit Flavorish Downtown</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feat, index) => (
          <div 
            key={index} 
            className="relative group p-6 bg-gradient-to-b from-neutral-900/60 to-neutral-900/20 border border-white/5 rounded-2xl hover:border-amber-500/20 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/[0.01] rounded-full blur-xl group-hover:bg-amber-500/[0.03] transition-all duration-300" />
            <div className="p-3 bg-neutral-800/50 rounded-xl border border-white/5 text-amber-400 w-fit mb-5 group-hover:scale-105 transition-transform duration-300">
              {feat.icon}
            </div>
            <h3 className="text-lg font-semibold text-white tracking-tight mb-2">{feat.title}</h3>
            <p className="text-sm text-neutral-400 font-sans tracking-wide leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --- 5, 7 & 8. LIVE LOCATION MAP, OPERATING HOURS & CAPACITY SUITE --- */
function LiveLocationSuite({ data, currentDay, branchStatus, showToast }: { 
  data: Branch; currentDay: keyof OperatingHours; branchStatus: { isOpen: boolean; text: string }; showToast: (m: string) => void 
}) {
  const gMapsUrl = `https://www.google.com/maps/search/?api=1&query=${data.location.latitude},${data.location.longitude}`;

  const copyCoordinates = () => {
    navigator.clipboard.writeText(`${data.location.latitude}, ${data.location.longitude}`);
    showToast("Coordinates copied to clipboard");
  };

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">Spatially Verified Operations</p>
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-white">Live Location & Schedule</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Interactive Simulated Map Box */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="relative flex-1 min-h-[380px] rounded-2xl overflow-hidden border border-white/5 bg-[#181818] group">
            {/* Real Interactive Google Maps Embedded Framework API or Fallback Placeholder Container with UI Markers */}
            <iframe 
              title="Branch Live Location Map"
              width="100%" 
              height="100%" 
              style={{ border: 0, filter: "invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)" }}
              allowFullScreen={false} 
              loading="lazy" 
              src={`https://maps.google.com/maps?q=${data.location.latitude},${data.location.longitude}&z=15&output=embed`}
              className="absolute inset-0 w-full h-full"
            />
            
            {/* Control Overlays */}
            <div className="absolute top-4 left-4 bg-[#111111]/90 backdrop-blur-md border border-white/10 px-3 py-2 rounded-xl flex items-center gap-3 shadow-xl">
              <div className="w-2 h-2 rounded-full bg-[#F59E0B] animate-ping" />
              <p className="text-xs font-medium text-neutral-300 tracking-wide">{data.name} Verified Hub</p>
            </div>

            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button 
                onClick={copyCoordinates}
                className="bg-[#111111]/90 hover:bg-[#151515] text-neutral-300 hover:text-white backdrop-blur-md border border-white/10 p-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all"
                title="Copy Long/Lat System Coordinates"
              >
                <FiCopy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Coordinates</span>
              </button>
              <a 
                href={gMapsUrl} 
                target="_blank" 
                rel="noreferrer"
                className="bg-[#F59E0B] hover:bg-[#FBBF24] text-[#111111] p-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg"
              >
                <FiExternalLink className="w-3.5 h-3.5" />
                <span>Open Google Maps</span>
              </a>
            </div>
          </div>

          {/* Subordinate Location Metadata Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-neutral-900/40 border border-white/5 rounded-xl text-xs">
            <div>
              <p className="text-neutral-500 uppercase tracking-wider font-semibold">Postal Code</p>
              <p className="text-neutral-200 font-medium mt-0.5">{data.location.zipcode || "10001"}</p>
            </div>
            <div>
              <p className="text-neutral-500 uppercase tracking-wider font-semibold">City Domain</p>
              <p className="text-neutral-200 font-medium mt-0.5">{data.location.city}</p>
            </div>
            <div>
              <p className="text-neutral-500 uppercase tracking-wider font-semibold">Latitude</p>
              <p className="text-neutral-200 font-mono mt-0.5">{data.location.latitude.toFixed(4)}° N</p>
            </div>
            <div>
              <p className="text-neutral-500 uppercase tracking-wider font-semibold">Longitude</p>
              <p className="text-neutral-200 font-mono mt-0.5">{data.location.longitude.toFixed(4)}° W</p>
            </div>
          </div>
        </div>

        {/* Operating Hours Calendar Sheet + Capacity Module Layout */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          {/* Operating Hours Scheduler */}
          <div className="bg-gradient-to-b from-neutral-900/80 to-neutral-900/30 border border-white/5 rounded-2xl p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                <FiClock className="text-amber-400 w-4 h-4" /> Weekly Timeline
              </h3>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${branchStatus.isOpen ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {branchStatus.text}
              </span>
            </div>

            <div className="space-y-2.5 my-4">
              {(Object.keys(data.operatingHours) as Array<keyof OperatingHours>).map((day) => {
                const isToday = day === currentDay;
                return (
                  <div 
                    key={day} 
                    className={`flex items-center justify-between text-sm py-2 px-3 rounded-xl transition-all ${
                      isToday 
                        ? 'bg-amber-500/10 border border-amber-500/20 font-medium text-white' 
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <span className="capitalize">{day}</span>
                    <span className={isToday ? 'text-amber-400 font-semibold' : 'font-mono text-xs'}>
                      {data.operatingHours[day]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 8. Visual Capacity Asset Component */}
          <div className="bg-gradient-to-r from-neutral-900/90 to-neutral-900/40 border border-white/5 rounded-2xl p-6 flex items-center justify-between gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/[0.01] rounded-full blur-2xl" />
            <div className="space-y-2 max-w-[70%]">
              <h3 className="text-sm uppercase tracking-wider font-bold text-neutral-400">Structural Space Capacity</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Optimized environment mapping certified for up to <span className="text-white font-semibold">{data.capacity} patrons</span> simultaneously for premium standard micro-gatherings, corporate workflows, and custom celebrations.
              </p>
            </div>
            <div className="text-right flex flex-col items-end justify-center min-w-[80px]">
              <div className="p-3 bg-neutral-800/80 rounded-xl border border-white/5 text-amber-400 mb-1">
                <FiUsers className="w-5 h-5" />
              </div>
              <span className="text-2xl font-serif font-bold text-white tracking-tight">{data.capacity}</span>
              <span className="text-[10px] text-neutral-500 font-semibold uppercase tracking-widest">Max Guests</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* --- 6. CONTACT SECTION (Interactive Copy-On-Click Cards) --- */
function ContactCards({ sectionData, showToast }: { sectionData: Branch; showToast: (m: string) => void }) {
  const cards = [
    {
      title: "Voice Infrastructure",
      value: sectionData.phone,
      sub: "Immediate concierge communications",
      href: `tel:${sectionData.phone}`,
      actionText: "Call Hub"
    },
    {
      title: "Digital Mailbox",
      value: sectionData.email,
      sub: "Corporate bookings & documentation",
      href: `mailto:${sectionData.email}`,
      actionText: "Send Mail"
    },
    {
      title: "Physical Hub Location",
      value: `${sectionData.location.address}, ${sectionData.location.city}`,
      sub: "Direct spatial routing interface",
      href: `https://www.google.com/maps/search/?api=1&query=${sectionData.location.latitude},${sectionData.location.longitude}`,
      actionText: "Navigate"
    }
  ];

  const copyText = (e: React.MouseEvent, val: string) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(val);
    showToast("Copied to infrastructure clipboard");
  };

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">Direct Communication Nodes</p>
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-white">Interactive Contact Desk</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((c, idx) => (
          <a 
            key={idx} 
            href={c.href} 
            target={idx === 2 ? "_blank" : "_self"} 
            rel="noreferrer"
            className="group block p-6 bg-neutral-900/40 border border-white/5 hover:border-white/10 rounded-2xl transition-all duration-300 relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs uppercase tracking-wider text-neutral-500 font-bold">{c.title}</span>
              <button 
                onClick={(e) => copyText(e, c.value)}
                className="p-2 bg-neutral-800/80 hover:bg-neutral-700/80 rounded-xl border border-white/5 text-neutral-400 hover:text-amber-400 transition-colors"
                title="Copy Value"
              >
                <FiCopy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-base font-medium text-white group-hover:text-amber-400 tracking-wide transition-colors duration-200 line-clamp-2 min-h-[48px] flex items-center">
              {c.value}
            </p>
            <p className="text-xs text-neutral-400 font-sans mt-2">{c.sub}</p>
            
            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-neutral-300 group-hover:text-white transition-colors">
              <span>{c.actionText}</span>
              <FiChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

/* --- 9. CUSTOMER EXPERIENCE TIMELINE --- */
function ExperienceTimeline() {
  const steps = [
    { label: "01 / Digital Booking", title: "Reservation Lock", description: "Secure your table alignment via our seamless online engine dashboard." },
    { label: "02 / The Arrival", title: "Atmosphere Entry", description: "Step directly into a meticulously curated premium sensory layout." },
    { label: "03 / Curated Dining", title: "Gastronomic Flow", description: "Indulge in seasonal compositions prepared by master culinary leads." },
    { label: "04 / Frictionless Out", title: "Instant Settlement", description: "Experience enterprise level payment processing webhooks instantly." }
  ];

  return (
    <section className="space-y-12 relative">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">The Hospitality Lifecycle</p>
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-white">Guest Journey Experience</h2>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8 pt-6">
        {/* Connection Axis Rail */}
        <div className="hidden md:block absolute top-[52px] left-4 right-4 h-[1px] bg-gradient-to-r from-neutral-800 via-amber-500/30 to-neutral-800 z-0" />
        
        {steps.map((step, index) => (
          <div key={index} className="relative z-10 space-y-4 group">
            <div className="flex items-center md:flex-col md:items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-[#111111] border border-amber-500/40 group-hover:border-amber-400 flex items-center justify-center text-xs font-bold text-amber-400 shadow-xl transition-colors duration-300">
                {index + 1}
              </div>
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest md:mt-2">{step.label}</span>
            </div>
            
            <div className="p-5 bg-neutral-900/30 border border-white/5 rounded-xl group-hover:bg-neutral-900/60 transition-all duration-300">
              <h3 className="text-base font-semibold text-white mb-1.5 tracking-tight">{step.title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --- 10. CTA SECTION --- */
function CTASection({ data }: { data: Branch }) {
  return (
    <section className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-neutral-900 to-[#151515] border border-white/5 p-8 sm:p-12 lg:p-16 text-center space-y-8 shadow-2xl">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/[0.03] via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-2xl mx-auto space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">Elevate Your Next Experience</p>
        <h2 className="text-3xl sm:text-5xl font-serif tracking-tight text-white leading-tight"> Ready to Experience <br />Flavorish Architecture?</h2>
        <p className="text-sm sm:text-base text-neutral-400 max-w-lg mx-auto font-sans leading-relaxed">
          Book your allocation matrix today or sync directly with our map modules for immediate directional routing.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <a 
          href={`https://www.google.com/maps/search/?api=1&query=${data.location.latitude},${data.location.longitude}`}
          target="_blank" 
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#FBBF24] text-[#111111] px-6 py-3.5 rounded-xl font-semibold transition-all shadow-xl transform hover:-translate-y-0.5"
        >
          <FiNavigation className="w-4 h-4" />
          <span>Get Spatial Directions</span>
        </a>
        <Link 
        to='/book-table'
        //   onClick={() => alert('Routing seamlessly to your configured reservation workflow container...')}
          className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3.5 rounded-xl font-medium border border-white/10 hover:border-white/20 transition-all"
        >
          Reserve Table Layout
        </Link>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------------
// SKELETON LOADING INFRASTRUCTURE
// ----------------------------------------------------------------------
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#111111] text-white p-8 space-y-12 animate-pulse max-w-7xl mx-auto pt-24">
      {/* Hero Banner Grid Box */}
      <div className="h-[45vh] bg-neutral-900 rounded-3xl w-full" />
      
      {/* Strip Skeletons */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 bg-neutral-900 rounded-2xl" />
        ))}
      </div>

      {/* Main Structural Twin Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="h-8 bg-neutral-900 rounded-xl w-1/3" />
          <div className="h-4 bg-neutral-900 rounded-lg w-full" />
          <div className="h-4 bg-neutral-900 rounded-lg w-5/6" />
          <div className="h-[300px] bg-neutral-900 rounded-2xl w-full" />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="h-64 bg-neutral-900 rounded-2xl w-full" />
          <div className="h-24 bg-neutral-900 rounded-2xl w-full" />
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// ERROR PLATFORM STATE
// ----------------------------------------------------------------------
function NoBranchState() {
  return (
    <div className="min-h-[80vh] bg-[#111111] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl mb-6">
        <FiMapPin className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-serif text-white tracking-tight mb-2">Select a branch to view its story</h2>
      <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
        Choose a branch from the navbar to load its about page details, location, and contact information.
      </p>
    </div>
  );
}

function ErrorState({ refetch }: { refetch?: () => void }) {
  return (
    <div className="min-h-[80vh] bg-[#111111] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl mb-6">
        <FiAlertTriangle className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-serif text-white tracking-tight mb-2">Data Sync Unsuccessful</h2>
      <p className="text-sm text-neutral-400 max-w-md mb-8 leading-relaxed">
        We encountered a problem resolving this branch layout context data node pipeline. Please verify network routing or initialize a state reload.
      </p>
      {refetch && (
        <button 
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-2.5 rounded-xl border border-white/10 text-sm font-medium transition-all"
        >
          <FiRefreshCw className="w-4 h-4" />
          <span>Retry Handshake</span>
        </button>
      )}
    </div>
  );
}