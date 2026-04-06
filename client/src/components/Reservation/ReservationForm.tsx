import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ReservationData, useReservationStore } from '@/stores/useReservationStore';
import { User, Phone, Users, MessageSquare } from 'lucide-react';

const reservationSchema = z.object({
    customerName: z.string().min(2, 'Name is required'),
    email: z.string().email('Valid email is required'),
    phoneNumber: z.string().min(10, 'Valid phone number is required'),
    numberOfGuests: z.number().min(1).max(8, 'Maximum 8 guests allowed'),
    groupType: z.enum(['custom', 'family', 'couple', 'friends']),
    specialRequest: z.string().optional()
});

interface ReservationFormProps {
    onSubmit: SubmitHandler<ReservationData>;
}

export function ReservationForm({ onSubmit }: ReservationFormProps) {
    const { guestCount } = useReservationStore();

    const { register, handleSubmit, formState: { errors } } = useForm<ReservationData>({
        resolver: zodResolver(reservationSchema),
        defaultValues: {
            customerName: '',
            email: '',
            phoneNumber: '',
            numberOfGuests: guestCount,
            groupType: 'couple',
            specialRequest: ''
        }
    });

    return (
        <form id="reservation-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <User size={14} className="text-primary" /> Full Name
                    </label>
                    <input
                        {...register('customerName')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="John Doe"
                    />
                    {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <Phone size={14} className="text-primary" /> Phone Number
                    </label>
                    <input
                        {...register('phoneNumber')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="+92 300 1234567"
                    />
                    {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <MessageSquare size={14} className="text-primary" /> Email Address
                    </label>
                    <input
                        type="email"
                        {...register('email')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="john@example.com"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <Users size={14} className="text-primary" /> Number of Guests
                    </label>
                    <input
                        type="number"
                        {...register('numberOfGuests', { valueAsNumber: true })}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm text-gray-700 placeholder:text-gray-400"
                        placeholder="1"
                    />
                    {errors.numberOfGuests && <p className="text-red-500 text-xs mt-1">{errors.numberOfGuests.message}</p>}
                </div>

                <div className="md:col-span-2 space-y-4">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <Users size={14} className="text-primary" /> Group Type
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['couple', 'family', 'friends', 'custom'].map((type) => (
                            <label key={type} className="relative cursor-pointer">
                                <input
                                    type="radio"
                                    value={type}
                                    {...register('groupType')}
                                    className="peer sr-only"
                                />
                                <div className="p-4 text-center bg-gray-50 border-2 border-gray-100 rounded-2xl peer-checked:border-primary peer-checked:bg-primary/5 transition-all">
                                    <span className="text-xs font-bold uppercase text-gray-500 peer-checked:text-secondary">{type}</span>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-bold text-gray-500 flex items-center gap-2">
                        <MessageSquare size={14} className="text-primary" /> Special Requests
                    </label>
                    <textarea
                        {...register('specialRequest')}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none focus:bg-white transition-all shadow-sm min-h-[120px] text-gray-700 placeholder:text-gray-400"
                        placeholder="e.g. Birthday decoration, window seat, baby chair..."
                    />
                </div>
            </div>
        </form>
    );
}
