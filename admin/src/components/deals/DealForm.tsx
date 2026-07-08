import React, { useState, useEffect } from 'react';
import { CreateDealInput, DealType, IDeal } from '../../types/deal.types';
import DealTypeSelector from './DealTypeSelector';
import DealProductSelector from './DealProductSelector';
import DealBranchSelector from './DealBranchSelector';
import DealProfitCard from './DealProfitCard';
import { Calendar, Clock, DollarSign, ArrowLeft, ArrowRight, Save, Image, Check } from 'lucide-react';
import { useBranchesQuery } from '../../hooks/branch';

interface SelectedProduct {
  productId: string;
  quantity: number;
  isFree: boolean;
  name: string;
  price: number;
  costPrice: number;
  image?: string;
}

interface DealFormProps {
  initialData?: IDeal;
  onSubmit: (formData: FormData) => void;
  isSubmitting: boolean;
}

const DAYS_OF_WEEK = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 }
];

export const DealForm: React.FC<DealFormProps> = ({ initialData, onSubmit, isSubmitting }) => {
  const [step, setStep] = useState(1);
  const { data: branches = [] } = useBranchesQuery();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<DealType>('COMBO');
  const [couponCode, setCouponCode] = useState('');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [buyQty, setBuyQty] = useState<number>(1);
  const [getQty, setGetQty] = useState<number>(1);

  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);
  
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [costPrice, setCostPrice] = useState<number>(0);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form with edit data
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setType(initialData.type || 'COMBO');
      setCouponCode(initialData.couponCode || '');
      setDiscountValue(initialData.discountValue || 0);
      setBuyQty(initialData.buyQty || 1);
      setGetQty(initialData.getQty || 1);
      setSellingPrice(initialData.sellingPrice || 0);
      setStartDate(initialData.startDate ? initialData.startDate.split('T')[0] : '');
      setEndDate(initialData.endDate ? initialData.endDate.split('T')[0] : '');
      setStartTime(initialData.startTime || '');
      setEndTime(initialData.endTime || '');
      setDaysOfWeek(initialData.daysOfWeek || []);
      setSelectedBranchIds(initialData.branchIds || []);
      
      if (initialData.image?.url) {
        setImagePreview(initialData.image.url);
      }

      if (initialData.items) {
        const productsMapped = initialData.items.map((item: any) => {
          const product = item.productId;
          return {
            productId: typeof product === 'string' ? product : product._id,
            quantity: item.quantity,
            isFree: item.isFree,
            name: typeof product === 'string' ? 'Product' : product.name,
            price: typeof product === 'string' ? 0 : product.price,
            costPrice: typeof product === 'string' ? 0 : (product.costPrice || 0),
            image: typeof product === 'string' ? undefined : product.image?.url
          };
        });
        setSelectedProducts(productsMapped);
      }
    }
  }, [initialData]);

  // Recalculate costPrice whenever selectedProducts changes
  useEffect(() => {
    const totalCost = selectedProducts.reduce((sum, p) => sum + (p.costPrice * p.quantity), 0);
    setCostPrice(totalCost);

    // If type is not combo, we might want to auto-fill selling price based on type
    if (type !== 'COMBO' && selectedProducts.length > 0) {
      const baseProduct = selectedProducts[0];
      if (type === 'PERCENTAGE') {
        const disc = baseProduct.price * (1 - (discountValue || 0) / 100);
        setSellingPrice(Math.round(disc * baseProduct.quantity));
      } else if (type === 'FIXED') {
        const disc = Math.max(0, baseProduct.price - (discountValue || 0));
        setSellingPrice(Math.round(disc * baseProduct.quantity));
      } else if (type === 'BUY_GET') {
        // Buy X Get Y: E.g. Buy 2 Get 1 Free. Cost is 2 * Price, but you get 3 products.
        // The total selling price for the pack is buyQty * price.
        setSellingPrice(baseProduct.price * (buyQty || 1));
      }
    }
  }, [selectedProducts, type, discountValue, buyQty, getQty]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleToggleDay = (day: number) => {
    if (daysOfWeek.includes(day)) {
      setDaysOfWeek(daysOfWeek.filter(d => d !== day));
    } else {
      setDaysOfWeek([...daysOfWeek, day]);
    }
  };

  const validateStep = (currentStep: number): boolean => {
    const stepErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!name.trim()) stepErrors.name = 'Deal name is required';
      if (!description.trim()) stepErrors.description = 'Description is required';
      if (type === 'COUPON' && !couponCode.trim()) stepErrors.couponCode = 'Coupon code is required';
      if ((type === 'PERCENTAGE' || type === 'FIXED') && (discountValue === undefined || discountValue === null || discountValue <= 0)) {
        stepErrors.discountValue = 'Valid discount value is required';
      }
      if (type === 'PERCENTAGE' && discountValue > 100) {
        stepErrors.discountValue = 'Percentage discount cannot exceed 100%';
      }
    }

    if (currentStep === 2) {
      if (selectedProducts.length === 0) {
        stepErrors.products = 'At least one product must be selected';
      }
    }

    if (currentStep === 3) {
      if (selectedBranchIds.length === 0) {
        stepErrors.branches = 'At least one branch must be selected';
      }
    }

    if (currentStep === 4) {
      if (sellingPrice < 0) {
        stepErrors.sellingPrice = 'Selling price cannot be negative';
      }
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(6, prev + 1));
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!validateStep(5)) return;

  //   const formData = new FormData();
  //   formData.append('name', name);
  //   formData.append('description', description);
  //   formData.append('type', type);
  //   formData.append('sellingPrice', String(sellingPrice));
    
  //   if (couponCode) formData.append('couponCode', couponCode);
  //   if (discountValue) formData.append('discountValue', String(discountValue));
  //   if (buyQty) formData.append('buyQty', String(buyQty));
  //   if (getQty) formData.append('getQty', String(getQty));

  //   selectedBranchIds.forEach((bId, idx) => {
  //     formData.append(`branchIds[${idx}]`, bId);
  //   });

  //   selectedProducts.forEach((p, idx) => {
  //     formData.append(`items[${idx}][productId]`, p.productId);
  //     formData.append(`items[${idx}][quantity]`, String(p.quantity));
  //     formData.append(`items[${idx}][isFree]`, String(p.isFree));
  //   });

  //   if (startDate) formData.append('startDate', new Date(startDate).toISOString());
  //   if (endDate) formData.append('endDate', new Date(endDate).toISOString());
  //   if (startTime) formData.append('startTime', startTime);
  //   if (endTime) formData.append('endTime', endTime);
    
  //   daysOfWeek.forEach((day, idx) => {
  //     formData.append(`daysOfWeek[${idx}]`, String(day));
  //   });

  //   if (imageFile) {
  //     formData.append('image', imageFile);
  //   }

  //   onSubmit(formData);
  // };

const handleSubmit = (e: React.FormEvent) => {

  e.preventDefault();


  if (!validateStep(5)) return;



  const formData = new FormData();



  formData.append('name', name);

  formData.append('description', description);

  formData.append('type', type);

  formData.append(
    'sellingPrice',
    String(sellingPrice)
  );



  if (couponCode) {
    formData.append(
      'couponCode',
      couponCode
    );
  }



  if (discountValue !== undefined) {

    formData.append(
      'discountValue',
      String(discountValue)
    );

  }



  if (buyQty !== undefined) {

    formData.append(
      'buyQty',
      String(buyQty)
    );

  }



  if (getQty !== undefined) {

    formData.append(
      'getQty',
      String(getQty)
    );

  }





  selectedBranchIds.forEach((bId, idx)=>{

    formData.append(
      `branchIds[${idx}]`,
      bId
    );

  });





  selectedProducts.forEach((p,idx)=>{


    formData.append(
      `items[${idx}][productId]`,
      p.productId
    );


    formData.append(
      `items[${idx}][quantity]`,
      String(p.quantity)
    );


    formData.append(
      `items[${idx}][isFree]`,
      String(p.isFree)
    );


  });






  // FIX DATE HERE

  if(startDate){

    formData.append(
      'startDate',
      startDate
    );

  }



  if(endDate){

    formData.append(
      'endDate',
      endDate
    );

  }





  if(startTime){

    formData.append(
      'startTime',
      startTime
    );

  }



  if(endTime){

    formData.append(
      'endTime',
      endTime
    );

  }





  daysOfWeek.forEach((day,idx)=>{

    formData.append(
      `daysOfWeek[${idx}]`,
      String(day)
    );

  });





  if(imageFile){

    formData.append(
      'image',
      imageFile
    );

  }



  onSubmit(formData);

};

  const stepsList = [
    'Basic Details',
    'Select Products',
    'Branches',
    'Pricing',
    'Schedule',
    'Review'
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Stepper Header */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
          {stepsList.map((label, idx) => {
            const stepNum = idx + 1;
            const isActive = step === stepNum;
            const isCompleted = step > stepNum;
            return (
              <React.Fragment key={label}>
                <div className="flex flex-col items-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border ${
                      isActive
                        ? 'bg-primary text-zinc-950 border-primary shadow-lg shadow-primary/20'
                        : isCompleted
                        ? 'bg-zinc-800 text-primary border-primary/50'
                        : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : stepNum}
                  </div>
                  <span className={`text-xs font-semibold mt-2 hidden md:block ${isActive ? 'text-primary' : 'text-zinc-500'}`}>
                    {label}
                  </span>
                </div>
                {idx < stepsList.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 transition-all duration-300 ${
                      step > stepNum ? 'bg-primary/50' : 'bg-zinc-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Steps Content */}
      <div className="min-h-[350px]">
        {/* Step 1: Basic Information */}
        {step === 1 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h3 className="text-white font-bold text-xl">Basic Deal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold">Deal Name *</label>
                <input
                  type="text"
                  placeholder="Enter deal name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                />
                {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold">Image Upload</label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-14 h-14 object-cover rounded-lg bg-zinc-950 border border-zinc-800"
                    />
                  )}
                  <label className="flex items-center gap-2 px-4 py-2 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg border border-zinc-800 cursor-pointer text-sm font-medium transition-colors">
                    <Image className="w-4 h-4" />
                    <span>Upload Image</span>
                    <input type="file" onChange={handleImageChange} className="hidden" accept="image/*" />
                  </label>
                </div>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-zinc-300 text-sm font-semibold">Description *</label>
                <textarea
                  placeholder="Enter deal description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm resize-none"
                />
                {errors.description && <p className="text-rose-400 text-xs mt-1">{errors.description}</p>}
              </div>
            </div>

            <div className="border-t border-zinc-800/80 pt-6">
              <label className="text-zinc-300 text-sm font-bold block mb-4">Select Deal Type</label>
              <DealTypeSelector value={type} onChange={setType} />
            </div>

            {/* Type Specific Fields */}
            {(type === 'PERCENTAGE' || type === 'FIXED' || type === 'COUPON' || type === 'BUY_GET') && (
              <div className="border-t border-zinc-800/80 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-950/20 p-4 rounded-xl border border-zinc-800/40">
                {type === 'COUPON' && (
                  <div className="space-y-2">
                    <label className="text-zinc-300 text-sm font-semibold">Coupon Promo Code *</label>
                    <input
                      type="text"
                      placeholder="e.g. SAVE20"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm font-bold uppercase tracking-wider"
                    />
                    {errors.couponCode && <p className="text-rose-400 text-xs mt-1">{errors.couponCode}</p>}
                  </div>
                )}

                {(type === 'PERCENTAGE' || type === 'FIXED') && (
                  <div className="space-y-2">
                    <label className="text-zinc-300 text-sm font-semibold">
                      Discount {type === 'PERCENTAGE' ? 'Percentage (%)' : 'Amount (PKR)'} *
                    </label>
                    <input
                      type="number"
                      placeholder={type === 'PERCENTAGE' ? 'e.g. 20' : 'e.g. 500'}
                      value={discountValue || ''}
                      onChange={(e) => setDiscountValue(parseFloat(e.target.value))}
                      className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                    />
                    {errors.discountValue && <p className="text-rose-400 text-xs mt-1">{errors.discountValue}</p>}
                  </div>
                )}

                {type === 'BUY_GET' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-zinc-300 text-sm font-semibold">Buy Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        value={buyQty}
                        onChange={(e) => setBuyQty(parseInt(e.target.value, 10))}
                        className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-zinc-300 text-sm font-semibold">Get Free Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        value={getQty}
                        onChange={(e) => setGetQty(parseInt(e.target.value, 10))}
                        className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Product Selection */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h3 className="text-white font-bold text-xl">Select Included Products</h3>
              <p className="text-zinc-400 text-sm mt-1">
                {type === 'COMBO' ? 'Add products to make this combo deal.' : 'Select products this discount is applicable to.'}
              </p>
              {errors.products && <p className="text-rose-400 text-sm mt-2">{errors.products}</p>}
            </div>
            <DealProductSelector
              selectedProducts={selectedProducts}
              onChange={setSelectedProducts}
              dealType={type}
            />
          </div>
        )}

        {/* Step 3: Branch Availability */}
        {step === 3 && (
          <div className="space-y-4">
            {errors.branches && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm">
                {errors.branches}
              </div>
            )}
            <DealBranchSelector selectedBranchIds={selectedBranchIds} onChange={setSelectedBranchIds} />
          </div>
        )}

        {/* Step 4: Pricing */}
        {step === 4 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h3 className="text-white font-bold text-xl">Pricing Setup</h3>
            
            <div className="space-y-2 max-w-md">
              <label className="text-zinc-300 text-sm font-semibold">Selling Price (PKR) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="number"
                  placeholder="Enter selling price"
                  value={sellingPrice || ''}
                  onChange={(e) => setSellingPrice(parseFloat(e.target.value))}
                  className="w-full bg-zinc-950 text-white pl-9 pr-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm font-semibold"
                />
              </div>
              {errors.sellingPrice && <p className="text-rose-400 text-xs mt-1">{errors.sellingPrice}</p>}
            </div>

            <DealProfitCard sellingPrice={sellingPrice} costPrice={costPrice} />
          </div>
        )}

        {/* Step 5: Schedule */}
        {step === 5 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h3 className="text-white font-bold text-xl">Schedule Availability</h3>
            <p className="text-zinc-400 text-sm">Configure when this deal is available for ordering.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-zinc-500" />
                  <span>Start Date</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-zinc-500" />
                  <span>End Date</span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-zinc-500" />
                  <span>Start Time</span>
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-sm font-semibold flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-zinc-500" />
                  <span>End Time</span>
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-zinc-950 text-white px-4 py-2.5 rounded-lg border border-zinc-800 focus:border-primary outline-none text-sm"
                />
              </div>
            </div>

            <div className="border-t border-zinc-800/80 pt-6">
              <label className="text-zinc-300 text-sm font-semibold block mb-3">Applicable Days of Week</label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const isChecked = daysOfWeek.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => handleToggleDay(day.value)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
                        isChecked
                          ? 'bg-primary/20 border-primary text-primary'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Review Summary */}
        {step === 6 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h3 className="text-white font-bold text-xl">Review & Submit</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Summary Left */}
              <div className="space-y-4">
                <div>
                  <h5 className="text-zinc-500 text-xs font-semibold uppercase">Deal Name</h5>
                  <p className="text-white text-lg font-bold mt-0.5">{name}</p>
                </div>
                <div>
                  <h5 className="text-zinc-500 text-xs font-semibold uppercase">Description</h5>
                  <p className="text-zinc-300 text-sm mt-0.5 leading-relaxed">{description}</p>
                </div>
                <div>
                  <h5 className="text-zinc-500 text-xs font-semibold uppercase">Type</h5>
                  <span className="inline-block px-2.5 py-1 bg-zinc-800 border border-zinc-750 text-white rounded text-xs font-bold mt-1.5 uppercase">
                    {type}
                  </span>
                </div>
                {type === 'COUPON' && (
                  <div>
                    <h5 className="text-zinc-500 text-xs font-semibold uppercase">Coupon Code</h5>
                    <p className="text-primary text-sm font-bold mt-0.5">{couponCode}</p>
                  </div>
                )}
                {daysOfWeek.length > 0 && (
                  <div>
                    <h5 className="text-zinc-500 text-xs font-semibold uppercase">Days active</h5>
                    <p className="text-zinc-300 text-sm mt-0.5">
                      {daysOfWeek.map(d => DAYS_OF_WEEK.find(x => x.value === d)?.label).join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Summary Right */}
              <div className="space-y-4">
                <div>
                  <h5 className="text-zinc-500 text-xs font-semibold uppercase">Products Included</h5>
                  <ul className="text-sm space-y-1.5 mt-1.5 max-h-40 overflow-y-auto pr-1">
                    {selectedProducts.map(p => (
                      <li key={p.productId} className="flex justify-between text-zinc-300 text-xs p-2 bg-zinc-950 rounded border border-zinc-800">
                        <span>{p.name} (x{p.quantity})</span>
                        <span className="font-semibold text-zinc-400">{p.price * p.quantity} PKR</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="text-zinc-500 text-xs font-semibold uppercase">Target Branches</h5>
                  <p className="text-zinc-300 text-xs mt-1.5">
                    {selectedBranchIds.map(id => branches.find(b => b._id === id)?.name).filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-800/80 pt-6">
              <DealProfitCard sellingPrice={sellingPrice} costPrice={costPrice} />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 pt-5">
        {step > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg border border-zinc-800 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {step < 6 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg border border-zinc-800 transition-colors text-sm font-semibold"
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-primary hover:bg-primary/95 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 rounded-lg transition-colors text-sm font-bold shadow-lg shadow-primary/10 ml-auto"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Deal...' : 'Save Deal'}</span>
          </button>
        )}
      </div>
    </form>
  );
};
export default DealForm;
