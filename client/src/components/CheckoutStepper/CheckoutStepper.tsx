import React from 'react';
import { Check } from 'lucide-react';

interface Step {
  label: string;
  description?: string;
}

interface CheckoutStepperProps {
  currentStep: number; // 1-indexed (1 to 6)
  steps: Step[];
}

export const CheckoutStepper: React.FC<CheckoutStepperProps> = ({ currentStep, steps }) => {
  return (
    <div className="w-full py-4 px-2 md:px-6">
      {/* Desktop Stepper */}
      <div className="hidden md:flex items-center justify-between relative">
        {/* Connection Line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-100 -z-10 rounded" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 rounded transition-all duration-500 ease-out" 
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isCompleted = currentStep > stepNum;
          const isActive = currentStep === stepNum;

          return (
            <div key={idx} className="flex flex-col items-center text-center px-4 bg-white relative z-10">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-primary border-primary text-secondary' 
                    : isActive 
                    ? 'border-primary bg-white text-primary ring-4 ring-primary/15 font-blackScale' 
                    : 'border-gray-200 bg-white text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <Check size={18} className="stroke-[3px]" />
                ) : (
                  <span className="text-sm font-bold">{stepNum}</span>
                )}
              </div>
              <span className={`mt-2 text-xs font-bold uppercase tracking-wider ${isActive ? 'text-secondary font-black' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile Stepper (Slim progress bar + status text) */}
      <div className="md:hidden flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-400">
          <span>Step {currentStep} of {steps.length}</span>
          <span className="text-secondary font-black">{steps[currentStep - 1]?.label}</span>
        </div>
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out rounded-full" 
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
export default CheckoutStepper;
