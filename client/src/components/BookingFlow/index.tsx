import React from 'react';
import { MapPin, Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { IPublicBranch, BookingFormData } from '@/types/booking';
import { Button } from '@/components/ui/button';

interface BranchSelectorProps {
  branches: IPublicBranch[];
  selected: IPublicBranch | null;
  isLoading: boolean;
  onSelect: (branch: IPublicBranch) => void;
}

export const BranchSelector: React.FC<BranchSelectorProps> = ({
  branches,
  selected,
  isLoading,
  onSelect,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Select a Branch</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((branch) => (
          <button
            key={branch._id}
            onClick={() => onSelect(branch)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selected?._id === branch._id
                ? 'border-orange-500 bg-orange-50'
                : 'border-gray-200 bg-white hover:border-orange-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-orange-500 mt-1 flex-shrink-0" />
              <div className="text-left flex-1">
                <h4 className="font-semibold text-gray-900">{branch.name}</h4>
                <p className="text-sm text-gray-600">{branch.location?.address || 'No address available'}</p>
                <p className="text-xs text-gray-500">{branch.location?.city || 'Unknown city'}</p>
                <div className="mt-2 flex gap-2 text-xs">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {branch.isActive ? 'Open for orders' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface DateTimePickerProps {
  date: string;
  time: string;
  slots: string[];
  isLoadingSlots: boolean;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  date,
  time,
  slots,
  isLoadingSlots,
  onDateChange,
  onTimeChange,
}) => {
  // Get minimum date (today)
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Select Date & Time</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date Picker */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-2" />
            Date
          </label>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Time Slots */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="w-4 h-4 inline mr-2" />
            Time
          </label>
          <div className="relative">
            {isLoadingSlots ? (
              <div className="flex items-center justify-center p-3 bg-gray-100 rounded-lg">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
              </div>
            ) : slots.length > 0 ? (
              <select
                value={time}
                onChange={(e) => onTimeChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none"
              >
                <option value="">Choose a time...</option>
                {slots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg text-yellow-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">No available slots for this date</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface GuestInfoProps {
  data: Partial<BookingFormData>;
  onChange: (updates: Partial<BookingFormData>) => void;
}

export const GuestInfo: React.FC<GuestInfoProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Guest Information</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <InputField
          label="Full Name"
          value={data.name || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ name: e.target.value })}
          placeholder="John Doe"
          required
        />

        {/* Email */}
        <InputField
          label="Email"
          type="email"
          value={data.email || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ email: e.target.value })}
          placeholder="john@example.com"
          required
        />

        {/* Phone */}
        <InputField
          label="Phone"
          type="tel"
          value={data.phone || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ phone: e.target.value })}
          placeholder="+1234567890"
          required
        />

        {/* Guests Count */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Users className="w-4 h-4 inline mr-2" />
            Number of Guests
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={data.guests || 2}
            onChange={(e) => onChange({ guests: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            required
          />
        </div>

        {/* Special Request */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Special Requests (Optional)
          </label>
          <textarea
            value={data.specialRequest || ''}
            onChange={(e) => onChange({ specialRequest: e.target.value })}
            placeholder="e.g., Window seat, no spicy food, celebration..."
            maxLength={500}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            {(data.specialRequest?.length || 0)}/500 characters
          </p>
        </div>
      </div>
    </div>
  );
};

const InputField = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
    />
  </div>
);

interface BookingSummaryProps {
  data: Partial<BookingFormData>;
  branch: IPublicBranch | null;
  isSubmitting: boolean;
  onConfirm: () => void;
  onEdit: () => void;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  data,
  branch,
  isSubmitting,
  onConfirm,
  onEdit,
}) => {
  return (
    <div className="bg-gray-50 rounded-lg p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Booking Summary</h3>

      <div className="space-y-3">
        {branch && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Branch:</span>
            <span className="font-medium text-gray-900">{branch.name}</span>
          </div>
        )}

        {data.date && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Date:</span>
            <span className="font-medium text-gray-900">{new Date(data.date).toLocaleDateString()}</span>
          </div>
        )}

        {data.time && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Time:</span>
            <span className="font-medium text-gray-900">{data.time}</span>
          </div>
        )}

        {data.guests && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Guests:</span>
            <span className="font-medium text-gray-900">{data.guests} people</span>
          </div>
        )}

        {data.name && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Name:</span>
            <span className="font-medium text-gray-900">{data.name}</span>
          </div>
        )}

        {data.specialRequest && (
          <div className="flex justify-between items-start">
            <span className="text-gray-600">Special Requests:</span>
            <span className="font-medium text-gray-900 text-right max-w-xs">{data.specialRequest}</span>
          </div>
        )}
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded p-3 mt-4">
        <p className="text-sm text-orange-800">
          📧 A confirmation email will be sent to <strong>{data.email}</strong>
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          onClick={onEdit}
          variant="outline"
          className="flex-1"
          disabled={isSubmitting}
        >
          Edit
        </Button>
        <Button
          onClick={onConfirm}
          className="flex-1"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
        </Button>
      </div>
    </div>
  );
};
