import React, { useState, useEffect } from 'react';
import { X, Upload, Plus, Loader2, Tag } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { menuService } from '../services/menuService';
import { categoryService, ICategory } from '../services/categoryService';
import { Alert } from '../components/Alert';

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVegetarian: boolean;
  preparationTime: number;
  isAvailable: boolean;
  featured: boolean;
  spicy?: 'low' | 'medium' | 'high' | '';
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    price: 0,
    category: '',
    image: '',
    isVegetarian: false,
    preparationTime: 15,
    isAvailable: true,
    featured: false,
    spicy: '',
  });

  const [categories, setCategories] = useState<ICategory[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  // const fetchCategories = async () => {
  //   try {
  //     const data = await categoryService.getAllCategories();
  //     setCategories(data);
  //     if (data.length > 0 && !formData.category) {
  //       setFormData(prev => ({ ...prev, category: data[0]._id || '' }));
  //     }
  //   } catch (err) {
  //     console.error('Failed to fetch categories');
  //   }
  // };
  const fetchCategories = async () => {
    try {
      const res = await categoryService.getAllCategories();

      // handle different API structures
      const categoriesData = Array.isArray(res)
        ? res
        : res?.data || res?.categories || [];

      setCategories(categoriesData);

      if (categoriesData.length > 0 && !formData.category) {
        setFormData(prev => ({
          ...prev,
          category: categoriesData[0]._id || '',
        }));
      }

    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setAlert({ type: 'error', message: 'Please upload a product image' });
      return;
    }

    setIsLoading(true);
    setAlert(null);

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('description', formData.description);
      submitData.append('price', String(formData.price));
      submitData.append('category', formData.category);
      submitData.append('isVegetarian', String(formData.isVegetarian));
      submitData.append('preparationTime', String(formData.preparationTime));
      submitData.append('isAvailable', String(formData.isAvailable));
      submitData.append('featured', String(formData.featured));
      if (formData.spicy) submitData.append('spicy', formData.spicy);
      submitData.append('image', imageFile);

      await menuService.createMenuItem(submitData);
      setAlert({ type: 'success', message: 'Product added successfully!' });

      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to add product' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
        <GlassCard className="w-full h-full sm:h-auto max-w-2xl relative my-8 sm:my-0 border border-indigo-500/20">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Alert */}
          {alert && (
            <div className="px-6 pt-4">
              <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
            </div>
          )}

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
            {/* Image Upload Section */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-300">Product Image *</label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center gap-3 p-6 border-2 border-dashed border-indigo-500/30 rounded-xl cursor-pointer hover:border-indigo-500/50 transition-colors bg-white/5"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-8 h-8 text-indigo-400 mb-2" />
                      <span className="text-sm text-gray-300">Click to upload image</span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Basic Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Margherita Pizza"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                />
              </div>

              {/* Price */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Price ($) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                >
                  <option value="" disabled>Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Preparation Time */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Prep Time (min)</label>
                <input
                  type="number"
                  name="preparationTime"
                  value={formData.preparationTime}
                  onChange={handleInputChange}
                  min="0"
                  step="1"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                placeholder="Describe the product..."
                rows={3}
                className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none resize-none"
              />
            </div>

            {/* Options Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Spiciness</label>
                <select
                  name="spicy"
                  value={formData.spicy}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white focus:border-indigo-500/50 outline-none"
                >
                  <option value="">None</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isVegetarian"
                  id="isVegetarian"
                  checked={formData.isVegetarian}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                />
                <label htmlFor="isVegetarian" className="text-sm text-gray-300 cursor-pointer">
                  Vegetarian
                </label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isAvailable"
                  id="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                />
                <label htmlFor="isAvailable" className="text-sm text-gray-300 cursor-pointer">
                  Available
                </label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="featured"
                  id="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                />
                <label htmlFor="featured" className="text-sm text-gray-300 cursor-pointer">
                  Featured
                </label>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 font-medium transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-medium shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Product'
                )}
              </button>
            </div>
          </form>
        </GlassCard>
      </div>
    </>
  );
};
