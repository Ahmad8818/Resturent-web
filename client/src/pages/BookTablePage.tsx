// import { useState, useEffect, useCallback, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Calendar, Users, ChevronRight, ChevronLeft, Table as TableIcon, CreditCard, CheckCircle, Info, Loader2, AlertCircle } from 'lucide-react';
// import { useReservationStore, Table } from '@/stores/useReservationStore';
// import { CATEGORIES, getSuggestedCategory, getReservationFee } from '@/utils/reservationFeeLogic';
// import { CategoryCard } from '@/components/TableCategory/CategoryCard';
// import { TableGrid } from '@/components/TableLayout/TableGrid';
// import { ReservationForm } from '@/components/Reservation/ReservationForm';
// import { PaymentSection } from '@/components/Reservation/PaymentSection';
// import { Button } from '@/components/ui/button';
// import toast from 'react-hot-toast';
// import { useNavigate } from 'react-router-dom';
// import { getAvailableTables, createBooking } from '@/config/api';
// import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';

// export function BookTablePage() {
//     const navigate = useNavigate();
//     const {
//         selectedCategory, selectedTable, guestCount, reservationDate, reservationTime,
//         setCategory, setTable, setGuestCount, setDateTime, setReservationData,
//         setReservationFee, reset, reservationFee, paymentMethod,
//         availableTables, setAvailableTables, isLoading, setLoading, error, setError,
//         fullTablePrice, setFullTablePrice
//     } = useReservationStore();

//     // Set a default full table price to demonstrate 5% logic
//     useEffect(() => {
//         if (fullTablePrice === 100) {
//             setFullTablePrice(120); // Example: $120 full price -> $6 deposit
//         }
//     }, [fullTablePrice, setFullTablePrice]);

//     const [step, setStep] = useState(1);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [showReceipt, setShowReceipt] = useState(false);
//     const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
//     const [duration] = useState(60); // Default 60 mins
//     const refreshInterval = useRef<NodeJS.Timeout | null>(null);

//     const suggestedCategory = getSuggestedCategory(guestCount);

//     const fetchTables = useCallback(async (showLoading = true) => {
//         if (!reservationDate) return;

//         if (showLoading) setLoading(true);
//         try {
//             const response = await getAvailableTables({
//                 date: reservationDate,
//                 startTime: reservationTime || undefined,
//                 duration
//             });
//             setAvailableTables(response.data.data);
//             setError(null);
//         } catch (err: any) {
//             setError(err.response?.data?.message || 'Failed to fetch table availability');
//             toast.error('Could not load tables. Please try again.');
//         } finally {
//             if (showLoading) setLoading(false);
//         }
//     }, [reservationDate, reservationTime, duration, setLoading, setAvailableTables, setError]);

//     // Initial fetch and real-time refresh (5 mins)
//     useEffect(() => {
//         fetchTables();

//         refreshInterval.current = setInterval(() => {
//             fetchTables(false);
//         }, 5 * 60 * 1000);

//         return () => {
//             if (refreshInterval.current) clearInterval(refreshInterval.current);
//         };
//     }, [fetchTables]);


//     const handleCategorySelect = (id: any) => {
//         setCategory(id);
//         const fee = getReservationFee(id);
//         setReservationFee(fee);
//         setTable(null); // Reset table selection on category change
//     };

//     const handleConfirmBooking = async () => {
//         setIsSubmitting(true);

//         try {
//             // 7. RECHECK AVAILABILITY BEFORE BOOKING
//             const response = await getAvailableTables({
//                 date: reservationDate,
//                 startTime: reservationTime,
//                 duration
//             });

//             const currentTables: Table[] = response.data.data;
//             const currentTable = currentTables.find(t => t._id === selectedTable?._id);

//             if (!currentTable || currentTable.status !== 'available') {
//                 toast.error('This table was just booked. Please select another.');
//                 setAvailableTables(currentTables);
//                 setTable(null);
//                 setStep(2);
//                 setIsSubmitting(false);
//                 return;
//             }

//             const reservationData = useReservationStore.getState().reservationData;

//             // Clean phone number (keep only digits)
//             const cleanPhone = reservationData?.phoneNumber.replace(/\D/g, '') || '';

//             // Final Payload Builder
//             const reservationPayload = {
//                 tableId: selectedTable?._id,
//                 tableType: selectedCategory,
//                 guests: guestCount,
//                 date: reservationDate,
//                 time: reservationTime,
//                 name: reservationData?.customerName,
//                 email: reservationData?.email,
//                 phone: cleanPhone,
//                 specialRequest: reservationData?.specialRequest,
//                 duration,
//                 status: paymentMethod === 'cod' ? 'pending' : 'confirmed',
//                 paymentMethod: paymentMethod,
//                 paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid'
//             };

//             const bookingRes = await createBooking(reservationPayload);

//             if (bookingRes.data.success) {
//                 toast.success('Table booked successfully!');

//                 // Prepare receipt data
//                 const newReceiptData: ReceiptData = {
//                     id: bookingRes.data.data._id || Math.random().toString(36).substr(2, 9),
//                     date: new Date().toLocaleString(),
//                     type: 'booking',
//                     customerName: reservationData?.customerName || 'Guest',
//                     customerPhone: cleanPhone,
//                     customerEmail: reservationData?.email,
//                     bookingDate: reservationDate,
//                     bookingTime: reservationTime,
//                     groupType: selectedCategory || 'Standard',
//                     guests: guestCount,
//                     deposit: reservationFee,
//                     tableNumber: (selectedTable as any)?.tableNumber?.toString()
//                 };

//                 setReceiptData(newReceiptData);
//                 setShowReceipt(true);
//             }
//         } catch (err: any) {
//             toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const handleReceiptClose = () => {
//         setShowReceipt(false);
//         reset();
//         navigate('/');
//     };

//     const nextStep = () => {
//         if (step === 1) {
//             if (!reservationDate || !reservationTime) {
//                 toast.error('Please select a date and time');
//                 return;
//             }
//             fetchTables();
//         }
//         if (step === 2 && !selectedTable) {
//             toast.error('Please select a table');
//             return;
//         }
//         setStep(s => s + 1);
//     };

//     const prevStep = () => setStep(s => s - 1);

//     const today = new Date().toISOString().split('T')[0];

//     return (
//         <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
//             <div className="container mx-auto px-6 max-w-5xl">
//                 {/* Header */}
//                 <div className="text-center mb-12">
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         className="inline-block bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
//                     >
//                         Reservation System
//                     </motion.div>
//                     <h1 className="text-5xl font-heading text-secondary mb-4">Book Your Table</h1>
//                     <p className="text-gray-500 max-w-xl mx-auto">
//                         Experience exceptional dining with our seamless reservation system. Select your preferred spot and time.
//                     </p>
//                 </div>

//                 {/* Progress Tracker */}
//                 <div className="flex items-center justify-between max-w-3xl mx-auto mb-16 relative">
//                     <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2" />
//                     {[1, 2, 3, 4].map((i) => (
//                         <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${step >= i ? 'bg-primary text-secondary scale-110 shadow-lg shadow-primary/20' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
//                             {i}
//                         </div>
//                     ))}
//                     <div
//                         className="absolute top-1/2 left-0 h-1 bg-primary transition-all duration-500 -z-10 -translate-y-1/2"
//                         style={{ width: `${((step - 1) / 3) * 100}%` }}
//                     />
//                 </div>

//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
//                     {/* Main Content */}
//                     <div className="lg:col-span-2">
//                         <AnimatePresence mode="wait">
//                             {step === 1 && (
//                                 <motion.div
//                                     key="step1"
//                                     initial={{ opacity: 0, x: 20 }}
//                                     animate={{ opacity: 1, x: 0 }}
//                                     exit={{ opacity: 0, x: -20 }}
//                                     className="space-y-8"
//                                 >
//                                     <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
//                                         <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
//                                             <Calendar className="text-primary" /> Select Date & Time
//                                         </h3>
//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-sm font-bold text-gray-500">Reservation Date</label>
//                                                 <input
//                                                     type="date"
//                                                     value={reservationDate}
//                                                     min={today}
//                                                     onChange={(e) => setDateTime(e.target.value, reservationTime)}
//                                                     className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none"
//                                                 />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-sm font-bold text-gray-500">Reservation Time</label>
//                                                 <select
//                                                     value={reservationTime}
//                                                     onChange={(e) => setDateTime(reservationDate, e.target.value)}
//                                                     className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none bg-white font-medium"
//                                                 >
//                                                     <option value="">Select Time</option>
//                                                     <option value="18:00">6:00 PM</option>
//                                                     <option value="18:30">6:30 PM</option>
//                                                     <option value="19:00">7:00 PM</option>
//                                                     <option value="19:30">7:30 PM</option>
//                                                     <option value="20:00">8:00 PM</option>
//                                                     <option value="20:30">8:30 PM</option>
//                                                     <option value="21:00">9:00 PM</option>
//                                                 </select>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
//                                         <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
//                                             <Users className="text-primary" /> Guest Count & Category
//                                         </h3>

//                                         <div className="mb-8">
//                                             <label className="text-sm font-bold text-gray-500 mb-2 block">How many guests?</label>
//                                             <div className="flex flex-wrap items-center gap-2">
//                                                 {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
//                                                     <button
//                                                         key={n}
//                                                         type="button"
//                                                         onClick={() => setGuestCount(n)}
//                                                         className={`w-10 h-10 rounded-full border-2 transition-all font-bold ${guestCount === n ? 'bg-primary border-primary text-secondary' : 'bg-transparent border-gray-100 text-gray-400 hover:border-primary/50'}`}
//                                                     >
//                                                         {n}
//                                                     </button>
//                                                 ))}
//                                                 <div className="flex items-center gap-2 ml-2">
//                                                     <span className="text-xs font-bold text-gray-400 uppercase">Custom:</span>
//                                                     <input
//                                                         type="number"
//                                                         min="1"
//                                                         value={guestCount > 8 ? guestCount : ''}
//                                                         onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)}
//                                                         className="w-16 h-10 px-2 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-center font-bold text-secondary"
//                                                         placeholder="9+"
//                                                     />
//                                                 </div>
//                                             </div>
//                                             <p className="text-[10px] text-gray-400 mt-2 italic flex items-center gap-1">
//                                                 <Info size={12} /> Minimum 1 guest. For large parties (10+), please call us.
//                                             </p>
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                                             {CATEGORIES.map((cat) => (
//                                                 <CategoryCard
//                                                     key={cat.id}
//                                                     category={cat}
//                                                     isSelected={selectedCategory === cat.id}
//                                                     isSuggested={suggestedCategory === cat.id}
//                                                     onSelect={handleCategorySelect}
//                                                 />
//                                             ))}
//                                         </div>
//                                     </div>

//                                     <Button
//                                         onClick={nextStep}
//                                         disabled={isLoading}
//                                         className="w-full py-6 text-lg rounded-2xl flex items-center justify-center gap-2"
//                                     >
//                                         {isLoading ? <Loader2 className="animate-spin" /> : 'Select Table'} <ChevronRight size={20} />
//                                     </Button>
//                                 </motion.div>
//                             )}

//                             {step === 2 && (
//                                 <motion.div
//                                     key="step2"
//                                     initial={{ opacity: 0, x: 20 }}
//                                     animate={{ opacity: 1, x: 0 }}
//                                     exit={{ opacity: 0, x: -20 }}
//                                     className="space-y-8"
//                                 >
//                                     <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 relative">
//                                         {isLoading && (
//                                             <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center rounded-3xl">
//                                                 <Loader2 className="w-10 h-10 text-primary animate-spin" />
//                                             </div>
//                                         )}
//                                         {error ? (
//                                             <div className="flex flex-col items-center justify-center py-12 text-center">
//                                                 <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
//                                                 <h4 className="text-lg font-bold text-secondary mb-2">Unavailable</h4>
//                                                 <p className="text-gray-500 max-w-xs">{error}</p>
//                                                 <Button variant="outline" onClick={() => fetchTables()} className="mt-6">Try Again</Button>
//                                             </div>
//                                         ) : availableTables.length === 0 && !isLoading ? (
//                                             <div className="flex flex-col items-center justify-center py-12 text-center">
//                                                 <TableIcon className="w-12 h-12 text-gray-300 mb-4" />
//                                                 <h4 className="text-lg font-bold text-secondary mb-2">No Tables Found</h4>
//                                                 <p className="text-gray-500 max-w-xs">We couldn't find any tables for your selection. Try a different time or guest count.</p>
//                                             </div>
//                                         ) : (
//                                             <TableGrid
//                                                 tables={availableTables}
//                                                 selectedTableId={selectedTable?._id ?? null}
//                                                 selectedCategory={selectedCategory}
//                                                 onTableSelect={setTable}
//                                             />
//                                         )}
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
//                                             <ChevronLeft size={20} /> Back
//                                         </Button>
//                                         <Button onClick={nextStep} className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2">
//                                             Customer Details <ChevronRight size={20} />
//                                         </Button>
//                                     </div>
//                                 </motion.div>
//                             )}

//                             {step === 3 && (
//                                 <motion.div
//                                     key="step3"
//                                     initial={{ opacity: 0, x: 20 }}
//                                     animate={{ opacity: 1, x: 0 }}
//                                     exit={{ opacity: 0, x: -20 }}
//                                     className="space-y-8"
//                                 >
//                                     <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
//                                         <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
//                                             <TableIcon className="text-primary" /> Provide Your Details
//                                         </h3>
//                                         <ReservationForm onSubmit={(data) => {
//                                             setReservationData(data);
//                                             nextStep();
//                                         }} />
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
//                                             <ChevronLeft size={20} /> Back
//                                         </Button>
//                                         <Button
//                                             form="reservation-form"
//                                             disabled={isSubmitting}
//                                             className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2"
//                                         >
//                                             Proceed to Payment <ChevronRight size={20} />
//                                         </Button>
//                                     </div>
//                                 </motion.div>
//                             )}

//                             {step === 4 && (
//                                 <motion.div
//                                     key="step4"
//                                     initial={{ opacity: 0, x: 20 }}
//                                     animate={{ opacity: 1, x: 0 }}
//                                     exit={{ opacity: 0, x: -20 }}
//                                     className="space-y-8"
//                                 >
//                                     <PaymentSection
//                                         isSubmitting={isSubmitting}
//                                         onConfirm={handleConfirmBooking}
//                                     />
//                                     <Button variant="outline" onClick={prevStep} className="w-full py-4 text-gray-400 border-none hover:bg-transparent">
//                                         <ChevronLeft size={16} /> Edit Details
//                                     </Button>
//                                 </motion.div>
//                             )}
//                         </AnimatePresence>
//                     </div>

//                     {/* Sidebar Summary */}
//                     <div className="lg:col-span-1">
//                         <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-32">
//                             <h4 className="text-lg font-bold text-secondary mb-8 pb-4 border-b border-gray-50">Booking Overview</h4>

//                             <div className="space-y-6">
//                                 <div className="flex items-start gap-4">
//                                     <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
//                                         <Calendar size={18} className="text-gray-400" />
//                                     </div>
//                                     <div>
//                                         <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date & Time</p>
//                                         <p className="font-bold text-secondary">{reservationDate || 'Not selected'} {reservationTime && `@ ${reservationTime}`}</p>
//                                     </div>
//                                 </div>

//                                 <div className="flex items-start gap-4">
//                                     <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
//                                         <Users size={18} className="text-gray-400" />
//                                     </div>
//                                     <div>
//                                         <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Guests</p>
//                                         <p className="font-bold text-secondary">{guestCount} {guestCount === 1 ? 'Person' : 'People'}</p>
//                                     </div>
//                                 </div>

//                                 <div className="flex items-start gap-4">
//                                     <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
//                                         <TableIcon size={18} className="text-gray-400" />
//                                     </div>
//                                     <div>
//                                         <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Table Details</p>
//                                         <p className="font-bold text-secondary">
//                                             {selectedTable ? `Table #${(selectedTable as any).tableNumber} (${(selectedTable as any).capacity} Seats)` : 'Selection Required'}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 {reservationFee > 0 && (
//                                     <div className="flex items-start gap-4 pt-4 border-t border-gray-50">
//                                         <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
//                                             <CreditCard size={18} className="text-primary" />
//                                         </div>
//                                         <div className="flex-1">
//                                             <div className="flex justify-between items-center">
//                                                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deposit Fee (5%)</p>
//                                                     <p className="text-[10px] text-gray-400 font-medium">Full: ₨{fullTablePrice.toFixed(0)}</p>
//                                                 </div>
//                                                 <p className="text-2xl font-heading text-primary">₨{reservationFee.toFixed(2)}</p>
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>

//                             {step < 4 && (
//                                 <div className="mt-12 flex items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
//                                     <CheckCircle size={16} className="text-green-500" />
//                                     <p className="text-[10px] text-gray-500 leading-tight">Prices include all applicable taxes and fees.</p>
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             <ReceiptModal
//                 isOpen={showReceipt}
//                 onClose={handleReceiptClose}
//                 data={receiptData}
//             />
//         </div>
//     );
// }

// note:test code 

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Users,
  ChevronRight,
  ChevronLeft,
  Table as TableIcon,
  CreditCard,
  CheckCircle,
  Info,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useReservationStore, Table } from '@/stores/useReservationStore';
import { CATEGORIES, getSuggestedCategory, getReservationFee } from '@/utils/reservationFeeLogic';
import { CategoryCard } from '@/components/TableCategory/CategoryCard';
import { TableGrid } from '@/components/TableLayout/TableGrid';
import { ReservationForm } from '@/components/Reservation/ReservationForm';
import { PaymentSection } from '@/components/Reservation/PaymentSection';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { getAvailableTables, createBooking } from '@/config/api';
import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';

export function BookTablePage() {
  const navigate = useNavigate();
  const {
    selectedCategory,
    selectedTable,
    guestCount,
    reservationDate,
    reservationTime,
    setCategory,
    setTable,
    setGuestCount,
    setDateTime,
    setReservationData,
    setReservationFee,
    reset,
    reservationFee,
    // paymentMethod,
    availableTables,
    setAvailableTables,
    isLoading,
    setLoading,
    error,
    setError,
    fullTablePrice,
    setFullTablePrice,
  } = useReservationStore();

  useEffect(() => {
    if (fullTablePrice === 100) {
      setFullTablePrice(120);
    }
  }, [fullTablePrice, setFullTablePrice]);

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [duration] = useState(60);
  const refreshInterval = useRef<NodeJS.Timeout | null>(null);

  const suggestedCategory = getSuggestedCategory(guestCount);

//   const fetchTables = useCallback(async (showLoading = true) => {
//     if (!reservationDate || !reservationTime) return;

//     if (showLoading) setLoading(true);

//     try {
//       const response = await getAvailableTables({
//         date: reservationDate,
//         time: reservationTime,
//         guests: guestCount,
//         duration,
//       });

//       const available = (response.data.data.availableTables || []).map((table: Table) => ({
//         ...table,
//         status: 'available' as const,
//       }));

//       setAvailableTables(available);
//       setError(null);
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to fetch table availability');
//       toast.error('Could not load tables. Please try again.');
//     } finally {
//       if (showLoading) setLoading(false);
//     }
//   }, [reservationDate, reservationTime, guestCount, duration, setLoading, setAvailableTables, setError]);
// note: test code 
const fetchTables = useCallback(async (showLoading = true) => {
  if (!reservationDate || !reservationTime) return [];

  if (showLoading) setLoading(true);

  try {
    const response = await getAvailableTables({
      date: reservationDate,
      time: reservationTime,
      guests: guestCount,
      duration,
    });

    // const available = response.data.data.availableTables ?? [];
    const available = response.data.data.availableTables.filter(
    (table:any) =>
    !selectedCategory ||
    table.type === selectedCategory
);
    setAvailableTables(available);

const currentSelected =
  useReservationStore.getState().selectedTable;

if (
  currentSelected &&
  !available.some(
    (t: Table) => t._id === currentSelected._id
  )
) {
  useReservationStore.getState().setTable(null);

  toast.error(
    'Your selected table was booked by another customer.'
  );
}
    setError(null);

    return available;
  } catch (err: any) {
    setError(err.response?.data?.message || 'Failed to fetch table availability');
    toast.error('Could not load tables. Please try again.');
    return [];
  } finally {
    if (showLoading) setLoading(false);
  }
}, [reservationDate, reservationTime, guestCount, duration, setLoading, setAvailableTables, setError]);
  useEffect(() => {
    if (step !== 2 || !reservationDate || !reservationTime) return;

    fetchTables();

    refreshInterval.current = setInterval(() => {
      fetchTables(false);
    }, 30 * 1000);

    return () => {
      if (refreshInterval.current) clearInterval(refreshInterval.current);
    };
  }, [step, reservationDate, reservationTime, guestCount, fetchTables]);

  const handleCategorySelect = (id: any) => {
    setCategory(id);
    setReservationFee(getReservationFee(id));
    setTable(null);
  };

//   const handleConfirmBooking = async () => {
//     if (!selectedTable) {
//       toast.error('Please select a table');
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const response = await getAvailableTables({
//         date: reservationDate,
//         time: reservationTime,
//         guests: guestCount,
//         duration,
//       });

//       const currentTables: Table[] = (response.data.data.availableTables || []).map((table: Table) => ({
//         ...table,
//         status: 'available' as const,
//       }));

//       const currentTable = currentTables.find(t => t._id === selectedTable._id);

//       if (!currentTable) {
//         toast.error('This table was just booked. Please select another.');
//         setAvailableTables(currentTables);
//         setTable(null);
//         setStep(2);
//         return;
//       }

//       const reservationData = useReservationStore.getState().reservationData;

//       const cleanPhone = reservationData?.phoneNumber.replace(/\D/g, '') || '';

//       const reservationPayload = {
//         tableId: selectedTable._id,
//         tableType: selectedCategory,
//         guests: guestCount,
//         date: reservationDate,
//         time: reservationTime,
//         name: reservationData?.customerName,
//         email: reservationData?.email,
//         phone: cleanPhone,
//         specialRequest: reservationData?.specialRequest,
//         duration,
//       };

//       const bookingRes = await createBooking(reservationPayload);
// console.log('BOOKING RESPONSE:', bookingRes.data);
//       if (bookingRes.data.success) {
//         toast.success('Table booked successfully!');

//         const newReceiptData: ReceiptData = {
//           id: bookingRes.data.data._id || Math.random().toString(36).substr(2, 9),
//           date: new Date().toLocaleString(),
//           type: 'booking',
//           customerName: reservationData?.customerName || 'Guest',
//           customerPhone: cleanPhone,
//           customerEmail: reservationData?.email,
//           bookingDate: reservationDate,
//           bookingTime: reservationTime,
//           groupType: selectedCategory || 'Standard',
//           guests: guestCount,
//           deposit: reservationFee,
//           tableNumber: selectedTable.tableNumber.toString(),
//         };

//         setReceiptData(newReceiptData);
//         setShowReceipt(true);
//       }
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };
const handleConfirmBooking = async () => {
  if (!selectedTable) {
    toast.error('Please select a table');
    return;
  }

  setIsSubmitting(true);

  try {
    const response = await getAvailableTables({
      date: reservationDate,
      time: reservationTime,
      guests: guestCount,
      duration,
    });

    const currentTables: Table[] = (response.data.data.availableTables || []).map((table: Table) => ({
      ...table,
      status: 'available' as const,
    }));

    const currentTable = currentTables.find((t) => t._id === selectedTable._id);

    if (!currentTable) {
      toast.error('This table was just booked. Please select another.');
      setAvailableTables(currentTables);
      setTable(null);
      setStep(2);
      return;
    }

    const reservationData = useReservationStore.getState().reservationData;
    const cleanPhone = reservationData?.phoneNumber.replace(/\D/g, '') || '';

    const reservationPayload = {
      tableId: selectedTable._id,
      tableType: selectedCategory,
      guests: guestCount,
      date: reservationDate,
      time: reservationTime,
      name: reservationData?.customerName,
      email: reservationData?.email,
      phone: cleanPhone,
      specialRequest: reservationData?.specialRequest,
      duration,
    };

    const bookingRes = await createBooking(reservationPayload);
    console.log('BOOKING RESPONSE:', bookingRes.data);

    if (bookingRes.data.success) {
      toast.success('Table booked successfully!');

      const bookingData = bookingRes.data.data;
      const branch =
        bookingData?.branchId && typeof bookingData.branchId === 'object'
          ? bookingData.branchId
          : null;

      const newReceiptData: ReceiptData = {
        id: bookingData?._id || Math.random().toString(36).substr(2, 9),
        date: new Date().toLocaleString(),
        type: 'booking',

        customerName: reservationData?.customerName || 'Guest',
        customerPhone: cleanPhone,
        customerEmail: reservationData?.email,

        branchName: branch?.name || 'DinOra Restaurant',
        branchPhone: branch?.contact?.phone || '',
        branchEmail: branch?.contact?.email || '',
        branchAddress: branch?.location?.address || '',
        branchCity: branch?.location?.city || '',

        bookingDate: reservationDate,
        bookingTime: reservationTime,
        groupType: selectedCategory || 'Standard',
        guests: guestCount,
        deposit: reservationFee,
        tableNumber: selectedTable.tableNumber.toString(),
      };

      setReceiptData(newReceiptData);
      setShowReceipt(true);
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};
  const handleReceiptClose = () => {
    setShowReceipt(false);
    reset();
    navigate('/');
  };
// note:test code
const nextStep = async () => {
  if (step === 1) {
    if (!reservationDate || !reservationTime) {
      toast.error('Please select a date and time');
      return;
    }

    const tables = await fetchTables();

    if (tables.length === 0) {
      toast.error('No tables available for this time.');
      return;
    }

    setStep(2);
    return;
  }

  if (step === 2 && !selectedTable) {
    toast.error('Please select a table');
    return;
  }

  setStep((s) => s + 1);
};
//   const nextStep = async () => {
//     if (step === 1) {
//       if (!reservationDate || !reservationTime) {
//         toast.error('Please select a date and time');
//         return;
//       }

//       await fetchTables();
//       setStep(2);
//       return;
//     }

//     if (step === 2 && !selectedTable) {
//       toast.error('Please select a table');
//       return;
//     }

//     setStep(s => s + 1);
//   };

  const prevStep = () => setStep(s => s - 1);
  const today = new Date().toISOString().split('T')[0];

  const timeOptions = [
    '18:00',
    '18:30',
    '19:00',
    '19:30',
    '20:00',
    '20:30',
    '21:00',
  ];

  const filteredTimes = timeOptions.filter((time) => {
    if (reservationDate !== today) return true;

    const [hour, minute] = time.split(':').map(Number);
    const slot = new Date();
    slot.setHours(hour, minute, 0, 0);

    return slot > new Date();
  });

  return (
    <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
          >
            Reservation System
          </motion.div>
          <h1 className="text-5xl font-heading text-secondary mb-4">Book Your Table</h1>
          <p className="text-gray-500 max-w-xl mx-auto">
            Experience exceptional dining with our seamless reservation system. Select your preferred spot and time.
          </p>
        </div>

        <div className="flex items-center justify-between max-w-3xl mx-auto mb-16 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2" />
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                step >= i
                  ? 'bg-primary text-secondary scale-110 shadow-lg shadow-primary/20'
                  : 'bg-white border-2 border-gray-200 text-gray-400'
              }`}
            >
              {i}
            </div>
          ))}
          <div
            className="absolute top-1/2 left-0 h-1 bg-primary transition-all duration-500 -z-10 -translate-y-1/2"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                      <Calendar className="text-primary" /> Select Date & Time
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500">Reservation Date</label>
                        <input
                          type="date"
                          value={reservationDate}
                          min={today}
                          onChange={(e) => {
                            setDateTime(e.target.value, reservationTime);
                            setTable(null);
                          }}
                          className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500">Reservation Time</label>
                        <select
                          value={reservationTime}
                          onChange={(e) => {
                            setDateTime(reservationDate, e.target.value);
                            setTable(null);
                          }}
                          className="w-full p-4 text-gray-500 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none bg-white font-medium"
                        >
                          <option value="">Select Time</option>
                          {filteredTimes.map((time) => (
                            <option key={time} value={time}>
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                      <Users className="text-primary" /> Guest Count & Category
                    </h3>

                    <div className="mb-8">
                      <label className="text-sm font-bold text-gray-500 mb-2 block">How many guests?</label>
                      <div className="flex flex-wrap items-center gap-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => {
                              setGuestCount(n);
                              setTable(null);
                            }}
                            className={`w-10 h-10 rounded-full border-2 transition-all font-bold ${
                              guestCount === n
                                ? 'bg-primary border-primary text-secondary'
                                : 'bg-transparent border-gray-100 text-gray-400 hover:border-primary/50'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        <div className="flex items-center gap-2 ml-2">
                          <span className="text-xs font-bold text-gray-400 uppercase">Custom:</span>
                          <input
                            type="number"
                            min="1"
                            value={guestCount > 8 ? guestCount : ''}
                            onChange={(e) => {
                              setGuestCount(parseInt(e.target.value) || 1);
                              setTable(null);
                            }}
                            className="w-16 h-10 px-2 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-center font-bold text-secondary"
                            placeholder="9+"
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-2 italic flex items-center gap-1">
                        <Info size={12} /> Minimum 1 guest. For large parties (10+), please call us.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {CATEGORIES.map((cat) => (
                        <CategoryCard
                          key={cat.id}
                          category={cat}
                          isSelected={selectedCategory === cat.id}
                          isSuggested={suggestedCategory === cat.id}
                          onSelect={handleCategorySelect}
                        />
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={nextStep}
                    disabled={isLoading}
                    className="w-full py-6 text-lg rounded-2xl flex items-center justify-center gap-2"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : 'Select Table'} <ChevronRight size={20} />
                  </Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 relative">
                    {isLoading && (
                      <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center rounded-3xl">
                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                      </div>
                    )}

                    {error ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                        <h4 className="text-lg font-bold text-secondary mb-2">Unavailable</h4>
                        <p className="text-gray-500 max-w-xs">{error}</p>
                        <Button variant="outline" onClick={() => fetchTables()} className="mt-6">
                          Try Again
                        </Button>
                      </div>
                    ) : availableTables.length === 0 && !isLoading ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <TableIcon className="w-12 h-12 text-gray-300 mb-4" />
                        <h4 className="text-lg font-bold text-secondary mb-2">No Tables Found</h4>
                        <p className="text-gray-500 max-w-xs">
                          We couldn't find any tables for your selection. Try a different time or guest count.
                        </p>
                      </div>
                    ) : (
                      <TableGrid
                        tables={availableTables}
                        selectedTableId={selectedTable?._id ?? null}
                        selectedCategory={selectedCategory}
                        onTableSelect={setTable}
                      />
                    )}
                  </div>

                  <div className="flex gap-4">
                    <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
                      <ChevronLeft size={20} /> Back
                    </Button>
                    <Button onClick={nextStep} className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2">
                      Customer Details <ChevronRight size={20} />
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                      <TableIcon className="text-primary" /> Provide Your Details
                    </h3>
                    <ReservationForm onSubmit={(data) => {
                      setReservationData(data);
                      nextStep();
                    }} />
                  </div>
                  <div className="flex gap-4">
                    <Button variant="outline" onClick={prevStep} className="flex-1 py-6 rounded-2xl">
                      <ChevronLeft size={20} /> Back
                    </Button>
                    <Button
                      form="reservation-form"
                      disabled={isSubmitting}
                      className="flex-[2] py-6 rounded-2xl flex items-center justify-center gap-2"
                    >
                      Proceed to Payment <ChevronRight size={20} />
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <PaymentSection
                    isSubmitting={isSubmitting}
                    onConfirm={handleConfirmBooking}
                  />
                  <Button variant="outline" onClick={prevStep} className="w-full py-4 text-gray-400 border-none hover:bg-transparent">
                    <ChevronLeft size={16} /> Edit Details
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-32">
              <h4 className="text-lg font-bold text-secondary mb-8 pb-4 border-b border-gray-50">Booking Overview</h4>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                    <Calendar size={18} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date & Time</p>
                    <p className="font-bold text-secondary">{reservationDate || 'Not selected'} {reservationTime && `@ ${reservationTime}`}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                    <Users size={18} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Guests</p>
                    <p className="font-bold text-secondary">{guestCount} {guestCount === 1 ? 'Person' : 'People'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                    <TableIcon size={18} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Table Details</p>
                    <p className="font-bold text-secondary">
                      {selectedTable ? `Table #${selectedTable.tableNumber} (${selectedTable.capacity} Seats)` : 'Selection Required'}
                    </p>
                  </div>
                </div>

                {reservationFee > 0 && (
                  <div className="flex items-start gap-4 pt-4 border-t border-gray-50">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <CreditCard size={18} className="text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deposit Fee (5%)</p>
                        <p className="text-[10px] text-gray-400 font-medium">Full: ₨{fullTablePrice.toFixed(0)}</p>
                      </div>
                      <p className="text-2xl font-heading text-primary">₨{reservationFee.toFixed(2)}</p>
                    </div>
                  </div>
                )}
              </div>

              {step < 4 && (
                <div className="mt-12 flex items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <CheckCircle size={16} className="text-green-500" />
                  <p className="text-[10px] text-gray-500 leading-tight">Prices include all applicable taxes and fees.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ReceiptModal
        isOpen={showReceipt}
        onClose={handleReceiptClose}
        data={receiptData}
      />
    </div>
  );
}
