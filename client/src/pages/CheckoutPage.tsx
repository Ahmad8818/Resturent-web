import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useBranch } from '@/hooks/useBranch';
import { useCustomer } from '@/hooks/useCustomer';
import { useAuth } from '@/hooks/useAuth';
import { CheckoutStepper } from '@/components/CheckoutStepper/CheckoutStepper';
import { OrderTypeSelector } from '@/components/OrderTypeSelector/OrderTypeSelector';
import { AddressSelector } from '@/components/AddressSelector/AddressSelector';
import { useOrderTypeStore } from '@/stores/useOrderTypeStore';
import { Button } from '@/components/ui/button';
import {
  MapPin, ChevronRight,
  ChevronLeft, Trash2, Plus, Minus, Lock, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService, OrderPayload } from '@/services/order.service';
import { v4 as uuidv4 } from 'uuid';
import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';
import { menuService } from '@/services/menu.service';
import { isAxiosError } from 'axios';
import { toCartAvailabilityItems } from '@/utils/cartAvailability';

const STEPS = [
  { label: 'Branch' },
  { label: 'Items' },
  { label: 'Order Type' },
  { label: 'Details' },
  { label: 'Payment' },
  { label: 'Success' }
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, calculatePricing } = useCart();
  const { selectedBranch } = useBranch();
  const selectedBranchId = selectedBranch?._id;
  const { orderType } = useOrderTypeStore();
  const { identity, isAuthenticated, selectedAddress, setAuthDrawerOpen } = useCustomer();
  const { updateProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [tableNumber, setTableNumber] = useState('');
  const [guestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe' | 'bank_transfer'>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingPhone, setIsSavingPhone] = useState(false);

  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [unavailableItems, setUnavailableItems] = useState<Array<{ id: string; name: string; message: string }>>([]);
  const [isCheckingCart, setIsCheckingCart] = useState(false);

  useEffect(() => {
    let active = true;

    if (!selectedBranchId || items.length === 0) {
      setUnavailableItems([]);
      setIsCheckingCart(false);
      return () => { active = false; };
    }

    setIsCheckingCart(true);
    menuService.validateCartItem({ items: toCartAvailabilityItems(items) }, selectedBranchId)
      .then(() => {
        if (active) setUnavailableItems([]);
      })
      .catch((error: unknown) => {
        const message = isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || 'Availability could not be verified. Please retry.'
          : 'Availability could not be verified. Please retry.';
        if (active) setUnavailableItems(items.map((item) => ({ id: item.id, name: item.name, message })));
      })
      .finally(() => {
        if (active) setIsCheckingCart(false);
    });

    return () => { active = false; };
  }, [items, selectedBranchId]);

  // Sync step changes or check requirements
  useEffect(() => {
    if (items.length === 0 && step < 6) {
      toast.error('Your cart is empty');
      navigate('/');
    }
  }, [items, navigate, step]);

  // Stepper Validations
  const validateStep = (currentStep: number): boolean => {
    if (currentStep === 1) {
      if (!selectedBranch) {
        toast.error('Please select a branch to proceed.');
        return false;
      }
      return true;
    }
    if (currentStep === 2) {
      if (items.length === 0) {
        toast.error('Please add some items to your cart.');
        return false;
      }
      return true;
    }
    if (currentStep === 3) {
      if (!orderType) {
        toast.error('Please select an order type.');
        return false;
      }
      if (orderType === 'dinein' && !isAuthenticated) {
        toast.error('Please login to use dine-in orders.');
        setAuthDrawerOpen(true);
        return false;
      }
      return true;
    }
    if (currentStep === 4) {
      if (orderType === 'dinein') {
        if (!tableNumber) {
          toast.error('Please enter your table number.');
          return false;
        }
      } else if (orderType === 'takeaway') {
        const nameVal = identity?.name || guestName;
        const phoneVal = identity?.phone || guestPhone;
        if (!nameVal || !phoneVal) {
          toast.error('Please enter name and phone number.');
          return false;
        }
      } else if (orderType === 'online') {
        if (!isAuthenticated) {
          toast.error('Delivery requires account authentication.');
          setAuthDrawerOpen(true);
          return false;
        }
        if (!selectedAddress) {
          toast.error('Please select or add a delivery address.');
          return false;
        }
      }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handlePlaceOrder = async () => {
    if (isCheckingCart) {
      toast.error('Please wait while we check your cart availability.');
      return;
    }
    if (unavailableItems.length > 0) {
      toast.error('Remove unavailable items or update their quantities before checkout.');
      return;
    }

    setIsSubmitting(true);
    const orderId = `ORD-${uuidv4().substring(0, 8).toUpperCase()}`;

    // Frontend validations
    const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);
    for (const item of items) {
      const idToValidate = item.isDeal ? (item.dealId || item.productId || item.id) : (item.productId || item.id);
      if (!isValidObjectId(String(idToValidate))) {
        toast.error(`Invalid product ID format for "${item.name}".`);
        setIsSubmitting(false);
        return;
      }
    }

    const orderItems = items.map(item => ({
      menuItemId: String(item.isDeal ? (item.dealId || item.productId || item.id) : (item.productId || item.id)),
      quantity: item.quantity,
      ...(item.isDeal ? { isDeal: true, dealId: String(item.dealId || item.productId || item.id) } : {}),
    }));

    const pricing = calculatePricing();

    if (!selectedBranch) {
      toast.error('Please select a branch to place this order.');
      setIsSubmitting(false);
      return;
    }

    const orderPayload: OrderPayload = {
      orderCode: orderId,
      items: orderItems,
      orderType: orderType === 'online' ? 'online' : (orderType === 'takeaway' ? 'takeaway' : 'dinein'),
      branchId: selectedBranch._id,
      paymentMethod: paymentMethod === 'cod' ? 'COD' : (paymentMethod === 'stripe' ? 'STRIPE' : 'BANK'),
    };

    // Address Mapping
    if (orderType === 'online') {
      orderPayload.deliveryAddress = {
        street: selectedAddress || 'N/A',
        city: selectedBranch?.location?.city || 'N/A',
        state: 'N/A',
        zipCode: '00000'
      };
      orderPayload.customerName = identity?.name || 'Customer';
      orderPayload.phone = identity?.phone || 'N/A';
      orderPayload.email = identity?.email || 'N/A';
    } else if (orderType === 'takeaway') {
      orderPayload.deliveryAddress = {
        street: `Self Pickup at ${selectedBranch?.name || 'Main Branch'}`,
        city: selectedBranch?.location?.city || 'N/A',
        state: 'N/A',
        zipCode: '00000'
      };
      orderPayload.customerName = identity?.name || guestName;
      orderPayload.phone = identity?.phone || guestPhone;
      orderPayload.email = identity?.email || guestEmail || 'N/A';
    } else {
      orderPayload.deliveryAddress = {
        street: `Table ${tableNumber}`,
        city: 'N/A',
        state: 'N/A',
        zipCode: '00000'
      };
      orderPayload.tableNumber = tableNumber;
    }

    try {
      toast.loading('Placing your order...', { id: 'place_order_toast' });
      const response = await orderService.placeOrder(orderPayload);

      if (response.success && response.data.checkoutUrl) {
        toast.success('Redirecting to Stripe payment...', { id: 'place_order_toast' });
        window.location.href = response.data.checkoutUrl;
        return;
      }

      toast.success('Order placed successfully!', { id: 'place_order_toast' });

      const generatedOrderCode = response.data?.order?.orderCode || orderId;
      const newReceiptData: ReceiptData = {
        id: generatedOrderCode,
        date: new Date().toLocaleString(),
        type: orderType === 'online' ? 'online' : (orderType === 'takeaway' ? 'takeaway' : 'dinein'),
        customerName: identity?.name || guestName || 'Guest',
        customerPhone: identity?.phone || guestPhone || 'N/A',
        customerEmail: identity?.email || guestEmail || 'N/A',
        items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
        subtotal: pricing.subtotal,
        tax: pricing.tax,
        total: pricing.total,
        tableNumber: tableNumber || undefined
      };

      setReceiptData(newReceiptData);
      setPendingOrderId(generatedOrderCode);
      setStep(6); // Success screen
      setShowReceipt(true);
    } catch (err: unknown) {
      console.error(err);
      const message = isAxiosError<{ message?: string; code?: string }>(err)
        ? err.response?.data?.message || 'Failed to place order'
        : 'Failed to place order';
      if (isAxiosError<{ message?: string; code?: string }>(err) && err.response?.status === 409) {
        setUnavailableItems(items.map((item) => ({ id: item.id, name: item.name, message })));
      }
      toast.error(message, { id: 'place_order_toast' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReceiptClose = () => {
    setShowReceipt(false);
    clearCart();
    if (pendingOrderId) {
      navigate(`/track/${pendingOrderId}`);
    } else {
      navigate('/');
    }
  };

  const pricing = calculatePricing();

  return (
    <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-6 max-w-5xl">
        <CheckoutStepper currentStep={step} steps={STEPS} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Main Form Area */}
          <div className="lg:col-span-2 space-y-6">
            {unavailableItems.length > 0 && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <p className="font-bold">Some cart items are no longer available.</p>
                <ul className="mt-2 list-disc pl-5">
                  {unavailableItems.map((item) => (
                    <li key={`${item.id}-${item.message}`}>
                      <span className="font-semibold">{item.name}:</span> {item.message}
                    </li>
                  ))}
                </ul>
                <p className="mt-2">Remove the affected item or adjust its quantity before placing your order.</p>
              </div>
            )}


            {/* Step 1: Branch Review */}
            {step === 1 && (
              <div className="bg-white p-6 md:p-8 rounded-[28px] border border-gray-150 shadow-sm space-y-4">
                <h3 className="text-xl font-heading text-secondary">Verify Dining Branch</h3>
                <p className="text-gray-400 text-xs">
                  Your order will be processed at this location.
                </p>
                {selectedBranch ? (
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-secondary text-base">{selectedBranch.name}</h4>
                      <p className="text-gray-400 text-xs mt-1">{selectedBranch.location?.address}</p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 font-bold px-3 py-1 rounded-full">
                      Selected
                    </span>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-red-50 text-red-700 rounded-2xl border border-dashed border-red-200">
                    <p className="font-bold">No Branch Selected</p>
                    <p className="text-xs mt-1">Please select a location from the navbar to proceed.</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Items Review */}
            {step === 2 && (
              <div className="bg-white p-6 md:p-8 rounded-[28px] border border-gray-150 shadow-sm space-y-4">
                <h3 className="text-xl font-heading text-secondary">Review Cart Items</h3>
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
                      <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover" />
                      <div className="flex-grow min-w-0">
                        <h4 className="font-bold text-secondary text-sm truncate">{item.name}</h4>
                        <p className="text-xs text-gray-400 mt-0.5">₨ {item.price}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(String(item.id), -1)}
                          className="p-1 hover:bg-gray-100 rounded-lg text-secondary"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-sm font-bold text-secondary w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(String(item.id), 1)}
                          className="p-1 hover:bg-gray-100 rounded-lg text-secondary"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(String(item.id))}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Order Type Selector */}
            {step === 3 && (
              <div className="bg-white p-6 md:p-8 rounded-[28px] border border-gray-150 shadow-sm">
                <OrderTypeSelector />
              </div>
            )}

            {/* Step 4: Customer / Address Details */}
            {step === 4 && (
              <div className="bg-white p-6 md:p-8 rounded-[28px] border border-gray-150 shadow-sm space-y-6">

                {orderType === 'dinein' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-heading text-secondary">Guest Dine-In</h3>
                    <p className="text-gray-400 text-xs leading-relaxed">
                      Enjoy your dining experience. Simply enter your table number to place the order directly.
                    </p>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Table Number / Code *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Table 4"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-full p-4 bg-gray-50 border border-gray-150 rounded-2xl focus:outline-none focus:border-primary text-secondary"
                      />
                    </div>
                  </div>
                )}

                {orderType === 'takeaway' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-heading text-secondary">Takeaway Info</h3>
                    {!isAuthenticated ? (
                      <div className="p-6 text-center bg-yellow-50/50 border border-yellow-100 rounded-2xl">
                        <Lock size={32} className="mx-auto text-primary mb-2" />
                        <p className="text-sm font-bold text-secondary mb-3">Login Required for Takeaway</p>
                        <Button onClick={() => setAuthDrawerOpen(true)} className="bg-primary text-secondary">
                          Sign In / Register
                        </Button>
                      </div>
                    ) : (
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-150 space-y-3">
                        <div>
                          <p className="text-sm font-bold text-secondary">{identity?.name}</p>
                          <p className="text-xs text-gray-500">{identity?.email}</p>
                        </div>
                        {identity?.phone ? (
                          <p className="text-xs font-medium text-secondary flex items-center gap-1.5">
                            <span className="text-gray-400">📞</span> {identity.phone}
                          </p>
                        ) : (
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number * (required for takeaway)</label>
                            <div className="flex gap-2">
                              <input
                                type="tel"
                                placeholder="+92 300 1234567"
                                value={guestPhone}
                                onChange={(e) => setGuestPhone(e.target.value)}
                                className="flex-1 p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary text-secondary text-sm"
                              />
                              <button
                                type="button"
                                disabled={isSavingPhone || !guestPhone.trim()}
                                onClick={async () => {
                                  if (!guestPhone.trim()) return;
                                  setIsSavingPhone(true);
                                  try {
                                    await updateProfile({ phone: guestPhone.trim() });
                                    toast.success('Phone number saved to your profile!');
                                    setGuestPhone('');
                                  } catch (err: unknown) {
                                    const message = isAxiosError<{ message?: string }>(err)
                                      ? err.response?.data?.message || 'Failed to save phone number.'
                                      : 'Failed to save phone number.';
                                    toast.error(message);
                                  } finally {
                                    setIsSavingPhone(false);
                                  }
                                }}
                                className="px-4 py-3 bg-primary text-secondary text-xs font-black rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                              >
                                {isSavingPhone ? '...' : 'Save'}
                              </button>
                            </div>
                            <p className="text-xs text-gray-400">This will be saved to your profile for future orders.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {orderType === 'online' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-heading text-secondary">Delivery Details</h3>
                    {!isAuthenticated ? (
                      <div className="p-6 text-center bg-yellow-50/50 border border-yellow-100 rounded-2xl">
                        <Lock size={32} className="mx-auto text-primary mb-2" />
                        <p className="text-sm font-bold text-secondary mb-3">Login Required for Delivery</p>
                        <Button onClick={() => setAuthDrawerOpen(true)} className="bg-primary text-secondary">
                          Sign In / Register
                        </Button>
                      </div>
                    ) : (
                      <AddressSelector />
                    )}
                  </div>
                )}

              </div>
            )}

            {/* Step 5: Payment Selector */}
            {step === 5 && (
              <div className="bg-white p-6 md:p-8 rounded-[28px] border border-gray-150 shadow-sm space-y-6">
                <h3 className="text-xl font-heading text-secondary">Select Payment Mode</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(['cod', 'stripe', 'bank_transfer'] as const).map((method) => {
                    const active = paymentMethod === method;
                    const isUnavailable = method === 'bank_transfer';
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          if (isUnavailable) return;
                          setPaymentMethod(method);
                        }}
                        disabled={isUnavailable}
                        className={`w-full p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center ${active ? 'border-primary bg-primary/5' : 'border-gray-150 hover:border-gray-300'} ${isUnavailable ? 'cursor-not-allowed opacity-60 bg-gray-50 border-gray-200' : 'cursor-pointer'} focus:outline-none focus:ring-2 focus:ring-primary`}
                      >
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${active ? 'border-primary' : 'border-gray-200'}`}>
                          {active && !isUnavailable && <div className="w-4 h-4 bg-primary rounded-full" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-secondary text-sm uppercase">
                            {method === 'cod' ? 'Cash' : method === 'stripe' ? 'Card' : 'Transfer'}
                          </h4>
                          <p className="text-gray-400 text-[10px] mt-0.5 uppercase tracking-wide">
                            {method === 'cod' ? 'On delivery' : method === 'stripe' ? 'via Stripe' : 'Bank Direct'}
                          </p>
                          {isUnavailable && (
                            <span className="mt-1 block text-[10px] font-semibold uppercase text-red-500">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 6: Success State */}
            {step === 6 && (
              <div className="bg-white p-8 rounded-[28px] border border-gray-150 shadow-sm text-center space-y-6">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={36} />
                </div>
                <div>
                  <h3 className="text-2xl font-heading text-secondary">Order Placed Successfully!</h3>
                  <p className="text-gray-400 text-xs mt-2 max-w-sm mx-auto">
                    Your order is confirmed and is being prepared. You can track your order status below.
                  </p>
                </div>
                <div className="pt-4">
                  <Button onClick={handleReceiptClose} className="w-full max-w-xs bg-primary text-secondary">
                    Track Your Order
                  </Button>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            {step < 6 && (
              <div className="flex justify-between items-center pt-4">
                <button
                  onClick={handlePrev}
                  disabled={step === 1}
                  className={`flex items-center gap-1.5 py-3 px-6 rounded-2xl border text-sm font-bold transition-all ${step === 1
                      ? 'opacity-40 cursor-not-allowed border-gray-100 text-gray-300'
                      : 'border-gray-200 text-secondary hover:bg-gray-50'
                    }`}
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                {step === 5 ? (
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting || isCheckingCart || unavailableItems.length > 0}
                    className="flex items-center gap-1.5 py-3 px-8 bg-primary text-secondary font-black rounded-2xl hover:bg-primary/95 transition-all shadow-md"
                  >
                    <span>{isSubmitting ? 'Placing Order...' : isCheckingCart ? 'Checking Cart...' : 'Place Order'}</span>
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1.5 py-3 px-8 bg-secondary text-white font-black rounded-2xl hover:bg-secondary/95 transition-all shadow-md"
                  >
                    <span>Next Step</span>
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>
            )}

          </div>

          {/* Checkout pricing breakdown sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-[28px] border border-gray-150 shadow-sm space-y-6 sticky top-28">
              <h4 className="font-heading text-xl text-secondary">Order Summary</h4>

              <div className="space-y-3.5 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">Subtotal</span>
                  <span className="font-bold text-secondary">₨ {pricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">VAT / Tax (15%)</span>
                  <span className="font-bold text-secondary">₨ {pricing.tax.toFixed(2)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600 font-medium">Deal Savings</span>
                    <span className="font-bold text-green-600">-₨ {pricing.discount.toFixed(2)}</span>
                  </div>
                )}
                {orderType === 'online' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400 font-medium">Delivery Fee</span>
                    <span className="font-bold text-secondary">₨ {pricing.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base pt-3.5 border-t border-gray-100">
                  <span className="font-bold text-secondary">Total</span>
                  <span className="font-black text-primary text-lg">₨ {pricing.total.toFixed(2)}</span>
                </div>
              </div>

              {selectedBranch && (
                <div className="p-3 bg-gray-50 rounded-xl flex items-start gap-2.5">
                  <MapPin size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Processing Branch</p>
                    <p className="text-xs font-bold text-secondary mt-0.5">{selectedBranch.name}</p>
                  </div>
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
