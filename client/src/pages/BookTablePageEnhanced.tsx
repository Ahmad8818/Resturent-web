import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  useBranches,
  useTimeSlots,
  useCheckAvailability,
  useCreateBooking,
} from '@/hooks/useBooking';
import {
  BranchSelector,
  DateTimePicker,
  GuestInfo,
  BookingSummary,
} from '@/components/BookingFlow';
import { BookingFormData, IPublicBranch } from '@/types/booking';

export function BookTablePageEnhanced() {
  const navigate = useNavigate();

  // ─── State ─────────────────────────────────────────────────────────────────
  const [step, setStep] = useState<'branch' | 'datetime' | 'info' | 'confirm' | 'success'>('branch');
  const [formData, setFormData] = useState<BookingFormData>({
    branch: null,
    date: '',
    time: '',
    guests: 2,
    name: '',
    email: '',
    phone: '',
  });

  // ─── Queries ──────────────────────────────────────────────────────────────
  const { data: branches = [], isLoading: branchesLoading } = useBranches();

  // Get time slots when date and branch are selected
  const timeSlotsParams =
    formData.branch && formData.date
      ? {
          date: formData.date,
          branchId: formData.branch._id,
          guests: formData.guests,
          duration: formData.duration || 60,
        }
      : null;
  const { data: timeSlotsData, isLoading: areSlotsLoading } = useTimeSlots(timeSlotsParams);

  // Check availability for specific time
  const availabilityParams =
    formData.branch && formData.date && formData.time
      ? {
          date: formData.date,
          branchId: formData.branch._id,
          time: formData.time,
          guests: formData.guests,
          duration: formData.duration || 60,
        }
      : null;
  const { data: availabilityData } = useCheckAvailability(availabilityParams);

  // ─── Mutations ──────────────────────────────────────────────────────────────
  const createBookingMutation = useCreateBooking();

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleBranchSelect = (branch: IPublicBranch) => {
    setFormData((prev) => ({ ...prev, branch, date: '', time: '' }));
    setStep('datetime');
  };

  const handleDateChange = (date: string) => {
    setFormData((prev) => ({ ...prev, date, time: '' }));
  };

  const handleTimeChange = (time: string) => {
    setFormData((prev) => ({ ...prev, time }));
  };

  const handleFormUpdate = (updates: Partial<BookingFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const canProceedToInfo = () => {
    return (
      formData.branch &&
      formData.date &&
      formData.time &&
      formData.guests > 0 &&
      availabilityData?.canBook
    );
  };

  const canConfirm = () => {
    return (
      formData.name.trim().length >= 2 &&
      formData.email.includes('@') &&
      formData.phone.length >= 10 &&
      formData.guests > 0
    );
  };

  const handleCreateBooking = async () => {
    if (!canConfirm() || !formData.branch) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await createBookingMutation.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        date: formData.date,
        time: formData.time,
        guests: formData.guests,
        branchId: formData.branch._id,
        specialRequest: formData.specialRequest,
        duration: formData.duration || 60,
      });

      setStep('success');
    } catch (error) {
      console.error('Booking failed:', error);
    }
  };

  // ─── Render Success Screen ──────────────────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mb-6"
          >
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
          </motion.div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-4">
            A confirmation email has been sent to <strong>{formData.email}</strong>
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm">
            <p className="text-gray-700">
              <strong>Booking Code:</strong> {createBookingMutation.data?._id}
            </p>
            <p className="text-gray-700 mt-2">
              📅 {new Date(formData.date).toLocaleDateString()} at {formData.time}
            </p>
            <p className="text-gray-700 mt-2">
              👥 Table for {formData.guests} guests at {formData.branch?.name}
            </p>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Check your email for further instructions and the option to reschedule or cancel.
          </p>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep('branch')}
              className="flex-1"
            >
              Make Another Booking
            </Button>
            <Button
              onClick={() => navigate('/account')}
              className="flex-1"
            >
              View My Bookings
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Render Main Booking Flow ────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          {step !== 'branch' && (
            <button
              onClick={() => setStep('branch')}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Book a Table</h1>
            <p className="text-gray-600">
              Step {step === 'branch' ? 1 : step === 'datetime' ? 2 : step === 'info' ? 3 : 4} of 4
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 flex gap-2">
          {(['branch', 'datetime', 'info', 'confirm'] as const).map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all ${
                s === step
                  ? 'bg-orange-500'
                  : ['branch', 'datetime', 'info', 'confirm'].indexOf(s) <
                    ['branch', 'datetime', 'info', 'confirm'].indexOf(step)
                  ? 'bg-orange-300'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Step 1: Branch Selection */}
            {step === 'branch' && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <BranchSelector
                  branches={branches}
                  selected={formData.branch}
                  isLoading={branchesLoading}
                  onSelect={handleBranchSelect}
                />
              </div>
            )}

            {/* Step 2: Date & Time */}
            {step === 'datetime' && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <DateTimePicker
                  date={formData.date}
                  time={formData.time}
                  slots={timeSlotsData?.slots || []}
                  isLoadingSlots={areSlotsLoading}
                  onDateChange={handleDateChange}
                  onTimeChange={handleTimeChange}
                />

                <div className="mt-6 flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep('branch')}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep('info')}
                    disabled={!canProceedToInfo()}
                    className="flex-1"
                  >
                    {createBookingMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Next'
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Guest Info */}
            {step === 'info' && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <GuestInfo data={formData} onChange={handleFormUpdate} />

                <div className="mt-6 flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep('datetime')}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep('confirm')}
                    disabled={!canConfirm()}
                    className="flex-1"
                  >
                    Review Booking
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 'confirm' && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <BookingSummary
                  data={formData}
                  branch={formData.branch}
                  isSubmitting={createBookingMutation.isPending}
                  onConfirm={handleCreateBooking}
                  onEdit={() => setStep('info')}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
