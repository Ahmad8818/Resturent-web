import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
// import { useCartStore } from '../../store/cartStore';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';
import { Loader2, ShieldCheck, CreditCard, Banknote, ShoppingBag } from 'lucide-react';

// ─── 1. Validation Schema (Zod) ────────────────────────────────────────────────
const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  zipCode: z.string().min(4, 'Valid zip code is required'),
  paymentMethod: z.enum(['cod', 'card'], {
    message: 'Please select a payment method',
  }),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

// ─── 2. Component Implementation ───────────────────────────────────────────────
export const CheckoutForm: React.FC = () => {
  const { cart, getTotalPrice, clearCart } = useCartStore();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: 'card' },
  });

  const selectedPaymentMethod = watch('paymentMethod');

  // ─── Financial Calculations
  const subTotal = getTotalPrice();
  const tax = subTotal * 0.08;
  const deliveryFee = subTotal >= 30 ? 0 : 3.99;
  const grandTotal = subTotal + tax + deliveryFee;

  // ─── 3. Submission / Payload Logic ───────────────────────────────────────────
  const onSubmit = async (data: CheckoutFormData) => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsSubmitting(true);

    try {
      // Generate ACID Idempotency Key exactly at submission
      const idempotencyKey = uuidv4();

      // Construct exact payload for backend (Omit orderId, status, timestamp)
      const payload = {
        orderCode: idempotencyKey.split('-')[0].toUpperCase(), // Short visual code
        items: cart.map(item => ({
          menuItemId: item.id || (item as any)._id,
          quantity: item.quantity,
        })),
        deliveryAddress: {
          street: data.street,
          city: data.city,
          state: 'N/A', // Assuming backend schema allows default or explicit state
          zipCode: data.zipCode,
        },
        paymentMethod: data.paymentMethod === 'cod' ? 'cash_on_delivery' : 'card',
        restaurantId: localStorage.getItem('tenantId') || 'DEFAULT', // Multi-tenant safeguard
      };

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const endpoint = data.paymentMethod === 'card' ? '/orders/stripe-checkout' : '/orders';

      const response = await axios.post(`${API_URL}${endpoint}`, payload, {
        headers: {
          'Idempotency-Key': idempotencyKey,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });

      clearCart();
      toast.success('Order placed successfully!');

      if (data.paymentMethod === 'card' && response.data.data?.url) {
        // Redirect to Stripe checkout
        window.location.href = response.data.data.url;
      } else {
        // Redirect to local tracking
        navigate(`/order-tracking/${response.data.data.orderCode || response.data.data._id}`);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to place order';
      toast.error(`Order failed: ${errorMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-sm border border-gray-100">
        <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Your cart is empty</h2>
        <button onClick={() => navigate('/menu')} className="mt-4 text-indigo-600 font-semibold hover:text-indigo-700">
          Return to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ─── LEFT: Checkout Form ─────────────────────────────────────────── */}
        <div className="lg:col-span-7 space-y-8 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Checkout</h2>
            <p className="text-sm text-gray-500 mt-1">Please enter your delivery and payment details.</p>
          </div>

          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6 flex flex-col">

            {/* Customer Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b pb-2">Customer Info</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                  <input
                    {...register('customerName')}
                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.customerName ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-indigo-500'} focus:outline-none focus:ring-2 transition-all bg-gray-50/50`}
                    placeholder="John Doe"
                  />
                  {errors.customerName && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.customerName.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
                  <input
                    {...register('phone')}
                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-indigo-500'} focus:outline-none focus:ring-2 transition-all bg-gray-50/50`}
                    placeholder="+1 (555) 000-0000"
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.phone.message}</p>}
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b pb-2">Delivery Address</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Street Address</label>
                <input
                  {...register('street')}
                  className={`w-full px-4 py-2.5 rounded-xl border ${errors.street ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-indigo-500'} focus:outline-none focus:ring-2 transition-all bg-gray-50/50`}
                  placeholder="123 Main St, Apt 4B"
                />
                {errors.street && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.street.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    {...register('city')}
                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.city ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-indigo-500'} focus:outline-none focus:ring-2 transition-all bg-gray-50/50`}
                    placeholder="New York"
                  />
                  {errors.city && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Zip Code</label>
                  <input
                    {...register('zipCode')}
                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.zipCode ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-indigo-500'} focus:outline-none focus:ring-2 transition-all bg-gray-50/50`}
                    placeholder="10001"
                  />
                  {errors.zipCode && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.zipCode.message}</p>}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b pb-2">Payment Option</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPaymentMethod === 'card' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-200'}`}>
                  <input type="radio" value="card" {...register('paymentMethod')} className="hidden" />
                  <CreditCard className={`w-6 h-6 mr-3 ${selectedPaymentMethod === 'card' ? 'text-indigo-600' : 'text-gray-400'}`} />
                  <span className={`font-semibold ${selectedPaymentMethod === 'card' ? 'text-indigo-900' : 'text-gray-700'}`}>Credit Card</span>
                </label>

                <label className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPaymentMethod === 'cod' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-200'}`}>
                  <input type="radio" value="cod" {...register('paymentMethod')} className="hidden" />
                  <Banknote className={`w-6 h-6 mr-3 ${selectedPaymentMethod === 'cod' ? 'text-indigo-600' : 'text-gray-400'}`} />
                  <span className={`font-semibold ${selectedPaymentMethod === 'cod' ? 'text-indigo-900' : 'text-gray-700'}`}>Cash on Delivery</span>
                </label>
              </div>
              {errors.paymentMethod && <p className="text-red-500 text-xs font-medium">{errors.paymentMethod.message}</p>}
            </div>

          </form>
        </div>

        {/* ─── RIGHT: Sticky Order Summary ─────────────────────────────────── */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-24 bg-gray-50 p-6 sm:p-8 rounded-3xl border border-gray-200">
            <h3 className="text-lg font-black text-gray-900 mb-6">Order Summary</h3>

            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto no-scrollbar pr-2">
              {cart.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-gray-200 flex-shrink-0 overflow-hidden">
                      <img src={item.images[0] || 'https://via.placeholder.com/150'} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="truncate pr-4">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-bold text-gray-900 flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 py-4 border-t border-b border-gray-200 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">${subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (8%)</span>
                <span className="font-semibold text-gray-900">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span className="font-semibold text-gray-900">{deliveryFee === 0 ? <span className="text-green-600 font-bold uppercase text-[10px] bg-green-100 px-2 py-0.5 rounded-full">Free</span> : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
            </div>

            <div className="flex justify-between py-6">
              <span className="text-xl font-black text-gray-900">Total</span>
              <span className="text-2xl font-black text-indigo-600">${grandTotal.toFixed(2)}</span>
            </div>

            <button
              form="checkout-form"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Processing Securely...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 mr-2" />
                  Place Order • ${(grandTotal).toFixed(2)}
                </>
              )}
            </button>
            <p className="text-center text-[10px] font-bold text-gray-400 mt-4 uppercase tracking-wider">
              Protected by ACID Compliant Infrastructure
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
