// import { useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Printer, X, CheckCircle, Table as TableIcon, MapPin, Phone, Mail, Clock } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// // import { cn } from '@/lib/utils';

// export interface ReceiptItem {
//     name: string;
//     quantity: number;
//     price: number;
// }

// // export interface ReceiptData {
// //     id: string;
// //     date: string;
// //     type: 'dinein' | 'online' | 'takeaway' | 'booking';
// //     customerName: string;
// //     customerPhone: string;
// //     customerEmail?: string;
// //     // Order specific
// //     items?: ReceiptItem[];
// //     subtotal?: number;
// //     tax?: number;
// //     total?: number;
// //     tableNumber?: string;
// //     // Booking specific
// //     bookingDate?: string;
// //     bookingTime?: string;
// //     groupType?: string;
// //     guests?: number;
// //     deposit?: number;
// // }

// export interface ReceiptData {
//     id: string;
//     date: string;
//     type: 'dinein' | 'online' | 'takeaway' | 'booking';

//     customerName: string;
//     customerPhone: string;
//     customerEmail?: string;

//     branchName?: string;
//     branchPhone?: string;
//     branchEmail?: string;
//     branchAddress?: string;
//     branchCity?: string;

//     items?: ReceiptItem[];
//     subtotal?: number;
//     tax?: number;
//     total?: number;
//     tableNumber?: string;

//     bookingDate?: string;
//     bookingTime?: string;
//     groupType?: string;
//     guests?: number;
//     deposit?: number;
// }

// interface ReceiptModalProps {
//     isOpen: boolean;
//     onClose: () => void;
//     data: ReceiptData | null;
// }

// export function ReceiptModal({ isOpen, onClose, data }: ReceiptModalProps) {
//     const printRef = useRef<HTMLDivElement>(null);

//     if (!data) return null;

//     const handlePrint = () => {
//         window.print();
//     };

//     return (
//         <AnimatePresence>
//             {isOpen && (
//                 <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:p-0 print:bg-white">
//                     <motion.div
//                         initial={{ opacity: 0, scale: 0.9, y: 20 }}
//                         animate={{ opacity: 1, scale: 1, y: 0 }}
//                         exit={{ opacity: 0, scale: 0.9, y: 20 }}
//                         className="bg-white rounded-[2rem] shadow-2xl max-w-xl w-full flex flex-col max-h-[90vh] overflow-hidden print:shadow-none print:max-h-none print:w-full print:rounded-none"
//                     >
//                         {/* Header - Not printed */}
//                         {/* <div className="p-6 border-b flex items-center justify-between bg-zinc-50 print:hidden">
//                             <div className="flex items-center gap-3">
//                                 <div className="p-2 bg-green-500/10 text-green-600 rounded-full">
//                                     <CheckCircle size={20} />
//                                 </div>
//                                 <h3 className="text-lg font-bold text-zinc-900">Successfully Generated</h3>
//                             </div>
//                             <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
//                                 <X size={20} />
//                             </button>
//                         </div> */}
//                         <div className="text-center space-y-2 pb-6 border-b border-dashed border-zinc-300">
//     <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 italic">
//         {data.branchName || 'DinOra Restaurant'}
//     </h1>

//     <p className="text-xs text-zinc-500">
//         {data.branchAddress}
//         {data.branchCity ? `, ${data.branchCity}` : ''}
//     </p>

//     {data.branchPhone && (
//         <p className="text-xs text-zinc-500">
//             {data.branchPhone}
//         </p>
//     )}

//     {data.branchEmail && (
//         <p className="text-xs text-zinc-500">
//             {data.branchEmail}
//         </p>
//     )}
// </div>

//                         {/* Receipt Content - The Printable Area */}
//                         <div
//                             ref={printRef}
//                             className="flex-1 overflow-y-auto p-8 md:p-12 font-mono text-zinc-800 print:overflow-visible print:p-0"
//                         >
//                             {/* Receipt Body */}
//                             <div className="max-w-md mx-auto space-y-6">
//                                 {/* Brand Header */}
//                                 <div className="text-center space-y-2 pb-6 border-b border-dashed border-zinc-300">
//                                     <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 italic">DinOra Restaurant</h1>
//                                     <p className="text-xs text-zinc-500">123 Culinary Avenue, Food City</p>
//                                     <p className="text-xs text-zinc-500">+1 (555) 000-RECEIPT</p>
//                                 </div>

//                                 {/* Order Meta */}
//                                 <div className="grid grid-cols-2 gap-4 text-xs">
//                                     <div className="space-y-1">
//                                         <p className="text-zinc-400 uppercase font-black text-[10px]">Reference ID</p>
//                                         <p className="font-bold text-zinc-900">#{data.id.split('-').pop()}</p>
//                                     </div>
//                                     <div className="space-y-1 text-right">
//                                         <p className="text-zinc-400 uppercase font-black text-[10px]">Date</p>
//                                         <p className="font-bold text-zinc-900">{data.date}</p>
//                                     </div>
//                                     <div className="space-y-1">
//                                         <p className="text-zinc-400 uppercase font-black text-[10px]">Order Type</p>
//                                         <p className="font-bold text-zinc-900 uppercase">{data.type}</p>
//                                     </div>
//                                     {data.tableNumber && (
//                                         <div className="space-y-1 text-right">
//                                             <p className="text-zinc-400 uppercase font-black text-[10px]">Table No.</p>
//                                             <p className="font-bold text-primary">{data.tableNumber}</p>
//                                         </div>
//                                     )}
//                                 </div>

//                                 {/* Customer Info */}
//                                 <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 space-y-3">
//                                     <div className="flex items-center gap-3 text-sm">
//                                         <MapPin size={14} className="text-zinc-400" />
//                                         <span className="font-medium">{data.customerName}</span>
//                                     </div>
//                                     <div className="flex items-center gap-3 text-sm">
//                                         <Phone size={14} className="text-zinc-400" />
//                                         <span>{data.customerPhone}</span>
//                                     </div>
//                                 </div>

//                                 {/* Details Section */}
//                                 {data.type === 'booking' ? (
//                                     <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
//                                         <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
//                                             <div className="flex items-center gap-3 text-primary">
//                                                 <TableIcon size={20} />
//                                                 <span className="font-black uppercase text-xs">Table Booking</span>
//                                             </div>
//                                             <span className="font-bold text-zinc-900">{data.groupType}</span>
//                                         </div>
//                                         <div className="grid grid-cols-2 gap-y-4 text-sm px-2">
//                                             <div className="flex items-center gap-2 text-zinc-500">
//                                                 <Clock size={14} /> <span>Time</span>
//                                             </div>
//                                             <div className="text-right font-bold">{data.bookingDate} @ {data.bookingTime}</div>

//                                             <div className="flex items-center gap-2 text-zinc-500">
//                                                 <CheckCircle size={14} /> <span>Deposit Paid</span>
//                                             </div>
//                                             <div className="text-right font-bold text-primary">₨{data.deposit?.toFixed(2)}</div>
//                                         </div>
//                                     </div>
//                                 ) : (
//                                     <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
//                                         <table className="w-full text-sm">
//                                             <thead className="text-zinc-400 border-b border-zinc-100 uppercase text-[10px] font-black">
//                                                 <tr>
//                                                     <th className="text-left py-2">Item</th>
//                                                     <th className="text-center py-2">Qty</th>
//                                                     <th className="text-right py-2">Price</th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody className="divide-y divide-zinc-50">
//                                                 {data.items?.map((item, i) => (
//                                                     <tr key={i}>
//                                                         <td className="py-3 font-medium">{item.name}</td>
//                                                         <td className="py-3 text-center text-zinc-500">{item.quantity}</td>
//                                                         <td className="py-3 text-right font-bold">₨{(item.price * item.quantity).toFixed(2)}</td>
//                                                     </tr>
//                                                 ))}
//                                             </tbody>
//                                         </table>

//                                         <div className="space-y-2 pt-4 border-t border-zinc-50">
//                                             <div className="flex justify-between text-xs text-zinc-500">
//                                                 <span>Subtotal</span>
//                                                 <span className="font-bold">₨{data.subtotal?.toFixed(2)}</span>
//                                             </div>
//                                             <div className="flex justify-between text-xs text-zinc-500">
//                                                 <span>Tax (15%)</span>
//                                                 <span className="font-bold">₨{data.tax?.toFixed(2)}</span>
//                                             </div>
//                                             <div className="flex justify-between text-xl font-black text-secondary pt-2">
//                                                 <span>Total</span>
//                                                 <span className="text-primary">₨{data.total?.toFixed(2)}</span>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}

//                                 {/* Footer */}
//                                 {/* <div className="text-center pt-8 space-y-4 text-zinc-400 text-[10px]">
//                                     <div className="flex justify-center gap-4">
//                                         <span className="flex items-center gap-1"><Mail size={10} /> support@feane.com</span>
//                                         <span className="flex items-center gap-1"><MapPin size={10} /> feane.com</span>
//                                     </div>
//                                     <p className="uppercase font-black tracking-widest text-zinc-300 italic text-[14px]">Thank You for Visiting!</p>
//                                     <p className="mt-2 text-zinc-300">Software Generated Receipt - No Signature Required</p>
//                                 </div> */}

//                                 <div className="flex flex-col items-center gap-2">
//     {data.branchEmail && (
//         <span className="flex items-center gap-1">
//             <Mail size={10} />
//             {data.branchEmail}
//         </span>
//     )}

//     <span className="flex items-center gap-1">
//         <MapPin size={10} />
//         {data.branchAddress}
//     </span>

//     {data.branchPhone && (
//         <span className="flex items-center gap-1">
//             <Phone size={10} />
//             {data.branchPhone}
//         </span>
//     )}
// </div>
//                             </div>
//                         </div>

//                         {/* Actions - Not printed */}
//                         <div className="p-6 border-t bg-zinc-50 flex gap-4 print:hidden">
//                             <Button
//                                 onClick={handlePrint}
//                                 variant="outline"
//                                 className="flex-1 gap-2 py-6 rounded-2xl border-2 hover:bg-zinc-100"
//                             >
//                                 <Printer size={18} /> Print / Save PDF
//                             </Button>
//                             <Button
//                                 onClick={onClose}
//                                 variant="primary"
//                                 className="flex-1 py-6 rounded-2xl shadow-lg"
//                             >
//                                 Done
//                             </Button>
//                         </div>
//                     </motion.div>
//                 </div>
//             )}
//         </AnimatePresence>
//     );
// }


// import { useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   Printer,
//   X,
//   CheckCircle,
//   Table as TableIcon,
//   MapPin,
//   Phone,
//   Mail,
//   Clock,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';

// export interface ReceiptItem {
//   name: string;
//   quantity: number;
//   price: number;
// }

// export interface ReceiptData {
//   id: string;
//   date: string;
//   type: 'dinein' | 'online' | 'takeaway' | 'booking';

//   customerName: string;
//   customerPhone: string;
//   customerEmail?: string;

//   branchName?: string;
//   branchPhone?: string;
//   branchEmail?: string;
//   branchAddress?: string;
//   branchCity?: string;

//   items?: ReceiptItem[];
//   subtotal?: number;
//   tax?: number;
//   total?: number;
//   tableNumber?: string;

//   bookingDate?: string;
//   bookingTime?: string;
//   groupType?: string;
//   guests?: number;
//   deposit?: number;
// }

// interface ReceiptModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   data: ReceiptData | null;
// }

// export function ReceiptModal({ isOpen, onClose, data }: ReceiptModalProps) {
//   const printRef = useRef<HTMLDivElement>(null);

//   if (!data) return null;

//   const handlePrint = () => {
//     window.print();
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:p-0 print:bg-white">
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9, y: 20 }}
//             animate={{ opacity: 1, scale: 1, y: 0 }}
//             exit={{ opacity: 0, scale: 0.9, y: 20 }}
//             className="bg-white rounded-[2rem] shadow-2xl max-w-xl w-full flex flex-col max-h-[90vh] overflow-hidden print:shadow-none print:max-h-none print:w-full print:rounded-none"
//           >
//             <div className="p-6 border-b flex items-center justify-between bg-zinc-50 print:hidden">
//               <div className="flex items-center gap-3">
//                 <div className="p-2 bg-green-500/10 text-green-600 rounded-full">
//                   <CheckCircle size={20} />
//                 </div>
//                 <h3 className="text-lg font-bold text-zinc-900">Successfully Generated</h3>
//               </div>
//               <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
//                 <X size={20} />
//               </button>
//             </div>

//             <div
//               ref={printRef}
//               className="flex-1 overflow-y-auto p-8 md:p-12 font-mono text-zinc-800 print:overflow-visible print:p-0"
//             >
//               <div className="max-w-md mx-auto space-y-6">
//                 <div className="text-center space-y-2 pb-6 border-b border-dashed border-zinc-300">
//                   <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 italic">
//                     {data.branchName || 'DinOra Restaurant'}
//                   </h1>

//                   <p className="text-xs text-zinc-500">
//                     {data.branchAddress}
//                     {data.branchCity ? `, ${data.branchCity}` : ''}
//                   </p>

//                   {data.branchPhone && (
//                     <p className="text-xs text-zinc-500">{data.branchPhone}</p>
//                   )}

//                   {data.branchEmail && (
//                     <p className="text-xs text-zinc-500">{data.branchEmail}</p>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-2 gap-4 text-xs">
//                   <div className="space-y-1">
//                     <p className="text-zinc-400 uppercase font-black text-[10px]">Reference ID</p>
//                     <p className="font-bold text-zinc-900">#{data.id.split('-').pop()}</p>
//                   </div>
//                   <div className="space-y-1 text-right">
//                     <p className="text-zinc-400 uppercase font-black text-[10px]">Date</p>
//                     <p className="font-bold text-zinc-900">{data.date}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-zinc-400 uppercase font-black text-[10px]">Order Type</p>
//                     <p className="font-bold text-zinc-900 uppercase">{data.type}</p>
//                   </div>
//                   {data.tableNumber && (
//                     <div className="space-y-1 text-right">
//                       <p className="text-zinc-400 uppercase font-black text-[10px]">Table No.</p>
//                       <p className="font-bold text-primary">{data.tableNumber}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 space-y-3">
//                   <div className="flex items-center gap-3 text-sm">
//                     <MapPin size={14} className="text-zinc-400" />
//                     <span className="font-medium">{data.customerName}</span>
//                   </div>
//                   <div className="flex items-center gap-3 text-sm">
//                     <Phone size={14} className="text-zinc-400" />
//                     <span>{data.customerPhone}</span>
//                   </div>
//                   {data.customerEmail && (
//                     <div className="flex items-center gap-3 text-sm">
//                       <Mail size={14} className="text-zinc-400" />
//                       <span>{data.customerEmail}</span>
//                     </div>
//                   )}
//                 </div>

//                 {data.type === 'booking' ? (
//                   <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
//                     <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
//                       <div className="flex items-center gap-3 text-primary">
//                         <TableIcon size={20} />
//                         <span className="font-black uppercase text-xs">Table Booking</span>
//                       </div>
//                       <span className="font-bold text-zinc-900">{data.groupType}</span>
//                     </div>

//                     <div className="grid grid-cols-2 gap-y-4 text-sm px-2">
//                       <div className="flex items-center gap-2 text-zinc-500">
//                         <Clock size={14} /> <span>Time</span>
//                       </div>
//                       <div className="text-right font-bold">
//                         {data.bookingDate} @ {data.bookingTime}
//                       </div>

//                       <div className="flex items-center gap-2 text-zinc-500">
//                         <CheckCircle size={14} /> <span>Deposit Paid</span>
//                       </div>
//                       <div className="text-right font-bold text-primary">
//                         ₨{data.deposit?.toFixed(2)}
//                       </div>

//                       <div className="flex items-center gap-2 text-zinc-500">
//                         <UsersLabel />
//                         <span>Guests</span>
//                       </div>
//                       <div className="text-right font-bold">{data.guests}</div>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
//                     <table className="w-full text-sm">
//                       <thead className="text-zinc-400 border-b border-zinc-100 uppercase text-[10px] font-black">
//                         <tr>
//                           <th className="text-left py-2">Item</th>
//                           <th className="text-center py-2">Qty</th>
//                           <th className="text-right py-2">Price</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-zinc-50">
//                         {data.items?.map((item, i) => (
//                           <tr key={i}>
//                             <td className="py-3 font-medium">{item.name}</td>
//                             <td className="py-3 text-center text-zinc-500">{item.quantity}</td>
//                             <td className="py-3 text-right font-bold">
//                               ₨{(item.price * item.quantity).toFixed(2)}
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>

//                     <div className="space-y-2 pt-4 border-t border-zinc-50">
//                       <div className="flex justify-between text-xs text-zinc-500">
//                         <span>Subtotal</span>
//                         <span className="font-bold">₨{data.subtotal?.toFixed(2)}</span>
//                       </div>
//                       <div className="flex justify-between text-xs text-zinc-500">
//                         <span>Tax (15%)</span>
//                         <span className="font-bold">₨{data.tax?.toFixed(2)}</span>
//                       </div>
//                       <div className="flex justify-between text-xl font-black text-secondary pt-2">
//                         <span>Total</span>
//                         <span className="text-primary">₨{data.total?.toFixed(2)}</span>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <div className="flex flex-col items-center gap-2 text-zinc-400 text-[10px]">
//                   {data.branchEmail && (
//                     <span className="flex items-center gap-1">
//                       <Mail size={10} />
//                       {data.branchEmail}
//                     </span>
//                   )}

//                   {data.branchAddress && (
//                     <span className="flex items-center gap-1">
//                       <MapPin size={10} />
//                       {data.branchAddress}
//                     </span>
//                   )}

//                   {data.branchPhone && (
//                     <span className="flex items-center gap-1">
//                       <Phone size={10} />
//                       {data.branchPhone}
//                     </span>
//                   )}

//                   <p className="uppercase font-black tracking-widest text-zinc-300 italic text-[14px]">
//                     Thank You for Visiting!
//                   </p>
//                   <p className="mt-2 text-zinc-300">Software Generated Receipt - No Signature Required</p>
//                 </div>
//               </div>
//             </div>

//             <div className="p-6 border-t bg-zinc-50 flex gap-4 print:hidden">
//               <Button
//                 onClick={handlePrint}
//                 variant="outline"
//                 className="flex-1 gap-2 py-6 rounded-2xl border-2 hover:bg-zinc-100"
//               >
//                 <Printer size={18} /> Print / Save PDF
//               </Button>
//               <Button
//                 onClick={onClose}
//                 variant="primary"
//                 className="flex-1 py-6 rounded-2xl shadow-lg"
//               >
//                 Done
//               </Button>
//             </div>
//           </motion.div>
//         </div>
//       )}
//     </AnimatePresence>
//   );
// }

// function UsersLabel() {
//   return <span className="inline-flex items-center">👥</span>;
// }



import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Printer,
  X,
  CheckCircle,
  Table as TableIcon,
  MapPin,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
}

export interface ReceiptData {
  id: string;
  date: string;
  type: 'dinein' | 'online' | 'takeaway' | 'booking';

  customerName: string;
  customerPhone: string;
  customerEmail?: string;

  branchName?: string;
  branchPhone?: string;
  branchEmail?: string;
  branchAddress?: string;
  branchCity?: string;

  items?: ReceiptItem[];
  subtotal?: number;
  tax?: number;
  total?: number;
  tableNumber?: string;

  bookingDate?: string;
  bookingTime?: string;
  groupType?: string;
  guests?: number;
  deposit?: number;
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReceiptData | null;
}

export function ReceiptModal({ isOpen, onClose, data }: ReceiptModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
//   if (!data) return null;
if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

   return (
    <AnimatePresence>
      {isOpen && (
        // <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:p-0 print:bg-white">
        <div
  className="
    fixed inset-0 z-[100]
    flex items-center justify-center
    p-4 bg-black/60 backdrop-blur-sm
    print:p-0 print:bg-white
    receipt-modal
  "
>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-[2rem] shadow-2xl max-w-xl w-full flex flex-col max-h-[90vh] overflow-hidden print:shadow-none print:max-h-none print:w-full print:rounded-none"
          >
            <div className="p-6 border-b flex items-center justify-between bg-zinc-50 print:hidden">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 text-green-600 rounded-full">
                  <CheckCircle size={20} />
                </div>
                <h3 className="text-lg font-bold text-zinc-900">Successfully Generated</h3>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div
              ref={printRef}
              className="receipt-print flex-1 overflow-y-auto p-8 md:p-12 font-mono text-zinc-800 print:overflow-visible print:p-0"
            >
              <div className="max-w-md mx-auto space-y-6">
                <div className="text-center space-y-2 pb-6 border-b border-dashed border-zinc-300">
                  <h1 className="text-3xl font-black uppercase tracking-tighter text-zinc-900 italic">
                    {data.branchName || 'DinOra Restaurant'}
                  </h1>

                  <p className="text-xs text-zinc-500">
                    {data.branchAddress}
                    {data.branchCity ? `, ${data.branchCity}` : ''}
                  </p>

                  {data.branchPhone && <p className="text-xs text-zinc-500">{data.branchPhone}</p>}

                  {data.branchEmail && <p className="text-xs text-zinc-500">{data.branchEmail}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="text-zinc-400 uppercase font-black text-[10px]">Reference ID</p>
                    <p className="font-bold text-zinc-900">#{data.id.split('-').pop()}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-zinc-400 uppercase font-black text-[10px]">Date</p>
                    <p className="font-bold text-zinc-900">{data.date}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-zinc-400 uppercase font-black text-[10px]">Order Type</p>
                    <p className="font-bold text-zinc-900 uppercase">{data.type}</p>
                  </div>
                  {data.tableNumber && (
                    <div className="space-y-1 text-right">
                      <p className="text-zinc-400 uppercase font-black text-[10px]">Table No.</p>
                      <p className="font-bold text-primary">{data.tableNumber}</p>
                    </div>
                  )}
                </div>

                <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin size={14} className="text-zinc-400" />
                    <span className="font-medium">{data.customerName}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone size={14} className="text-zinc-400" />
                    <span>{data.customerPhone}</span>
                  </div>
                  {data.customerEmail && (
                    <div className="flex items-center gap-3 text-sm">
                      <Mail size={14} className="text-zinc-400" />
                      <span>{data.customerEmail}</span>
                    </div>
                  )}
                </div>

                {data.type === 'booking' ? (
                  <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
                    <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
                      <div className="flex items-center gap-3 text-primary">
                        <TableIcon size={20} />
                        <span className="font-black uppercase text-xs">Table Booking</span>
                      </div>
                      <span className="font-bold text-zinc-900">{data.groupType}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-4 text-sm px-2">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Clock size={14} /> <span>Time</span>
                      </div>
                      <div className="text-right font-bold">
                        {data.bookingDate} @ {data.bookingTime}
                      </div>

                      <div className="flex items-center gap-2 text-zinc-500">
                        <CheckCircle size={14} /> <span>Deposit Paid</span>
                      </div>
                      <div className="text-right font-bold text-primary">₨{data.deposit?.toFixed(2)}</div>

                      <div className="flex items-center gap-2 text-zinc-500">
                        <span className="inline-flex items-center">👥</span>
                        <span>Guests</span>
                      </div>
                      <div className="text-right font-bold">{data.guests}</div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 py-6 border-b border-dashed border-zinc-300">
                    <table className="w-full text-sm">
                      <thead className="text-zinc-400 border-b border-zinc-100 uppercase text-[10px] font-black">
                        <tr>
                          <th className="text-left py-2">Item</th>
                          <th className="text-center py-2">Qty</th>
                          <th className="text-right py-2">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-50">
                        {data.items?.map((item, i) => (
                          <tr key={i}>
                            <td className="py-3 font-medium">{item.name}</td>
                            <td className="py-3 text-center text-zinc-500">{item.quantity}</td>
                            <td className="py-3 text-right font-bold">
                              ₨{(item.price * item.quantity).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="space-y-2 pt-4 border-t border-zinc-50">
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>Subtotal</span>
                        <span className="font-bold">₨{data.subtotal?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>Tax (15%)</span>
                        <span className="font-bold">₨{data.tax?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xl font-black text-secondary pt-2">
                        <span>Total</span>
                        <span className="text-primary">₨{data.total?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center gap-2 text-zinc-400 text-[10px]">
                  {data.branchEmail && (
                    <span className="flex items-center gap-1">
                      <Mail size={10} />
                      {data.branchEmail}
                    </span>
                  )}
                  {data.branchAddress && (
                    <span className="flex items-center gap-1">
                      <MapPin size={10} />
                      {data.branchAddress}
                    </span>
                  )}
                  {data.branchPhone && (
                    <span className="flex items-center gap-1">
                      <Phone size={10} />
                      {data.branchPhone}
                    </span>
                  )}

                  <p className="uppercase font-black tracking-widest text-zinc-300 italic text-[14px]">
                    Thank You for Visiting!
                  </p>
                  <p className="mt-2 text-zinc-300">Software Generated Receipt - No Signature Required</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-zinc-50 flex gap-4 print:hidden">
              <Button
                onClick={handlePrint}
                variant="outline"
                className="flex-1 gap-2 py-6 rounded-2xl border-2 hover:bg-zinc-100"
              >
                <Printer size={18} /> Print / Save PDF
              </Button>
              <Button onClick={onClose} variant="primary" className="flex-1 py-6 rounded-2xl shadow-lg">
                Done
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}