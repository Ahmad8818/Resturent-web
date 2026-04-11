import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useCreateMenuItem, useUpdateMenuItem } from '../hooks/menu';
import { useCategories } from '../hooks/category';
import { IMenuItem, ICategory } from '../types';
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
  isDeal: boolean;
  dealPrice?: number;
  spicy?: 'low' | 'medium' | 'high' | '';
  stock: number;
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: IMenuItem | null;
}

const INITIAL_FORM_DATA: ProductFormData = {
  name: '',
  description: '',
  price: 0,
  category: '',
  image: '',
  isVegetarian: false,
  preparationTime: 15,
  isAvailable: true,
  featured: false,
  isDeal: false,
  dealPrice: 0,
  spicy: '',
  stock: 9999,
};

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, product }) => {
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const isEdit = !!product;

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: typeof product.category === 'object' ? product.category._id : product.category,
        image: product.image.url,
        isVegetarian: product.isVegetarian || false,
        preparationTime: product.preparationTime || 15,
        isAvailable: product.isAvailable ?? true,
        featured: product.featured || false,
        isDeal: product.isDeal || false,
        dealPrice: product.dealPrice || 0,
        spicy: product.spicy || '',
        stock: product.stock !== undefined ? product.stock : 9999,
      });
      setImagePreview(product.image.url);
    } else {
      setFormData(INITIAL_FORM_DATA);
      setImagePreview('');
      setImageFile(null);
    }
  }, [product, isOpen]);

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !formData.category) {
      setFormData(prev => ({ ...prev, category: categories[0]._id }));
    }
  }, [categories, isEdit]);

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
    
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', String(formData.price));
    submitData.append('category', formData.category);
    submitData.append('isVegetarian', String(formData.isVegetarian));
    submitData.append('preparationTime', String(formData.preparationTime));
    submitData.append('stock', String(formData.stock));
    submitData.append('isAvailable', String(formData.isAvailable));
    submitData.append('featured', String(formData.featured));
    submitData.append('isDeal', String(formData.isDeal));
    if (formData.isDeal && formData.dealPrice) submitData.append('dealPrice', String(formData.dealPrice));
    if (formData.spicy) submitData.append('spicy', formData.spicy);
    
    if (imageFile) {
      submitData.append('image', imageFile);
    }

    if (isEdit) {
      updateMutation.mutate({ id: product._id, data: submitData }, {
        onSuccess: () => onClose()
      });
    } else {
      if (!imageFile) {
        alert('Please upload an image');
        return;
      }
      createMutation.mutate(submitData, {
        onSuccess: () => onClose()
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
        <GlassCard className="w-full h-full sm:h-auto max-w-2xl relative my-8 sm:my-0 border border-indigo-500/20">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
            <h2 className="text-xl font-bold text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
            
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Margherita Pizza"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>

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
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  disabled={isLoadingCategories}
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                >
                  <option value="" disabled>Select Category</option>
                  {categories.map((cat: ICategory) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Prep Time (min)</label>
                <input
                  type="number"
                  name="preparationTime"
                  value={formData.preparationTime}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Stock Limit</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">Spiciness</label>
                <select
                  name="spicy"
                  value={formData.spicy}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none"
                >
                  <option value="">None</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isVegetarian"
                  id="isVegetarian"
                  checked={formData.isVegetarian}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="isVegetarian" className="text-sm text-gray-300 cursor-pointer">Vegetarian</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isAvailable"
                  id="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="isAvailable" className="text-sm text-gray-300 cursor-pointer">Available</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="featured"
                  id="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="featured" className="text-sm text-gray-300 cursor-pointer">Featured</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isDeal"
                  id="isDeal"
                  checked={formData.isDeal}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="isDeal" className="text-sm text-gray-300 cursor-pointer">Special Deal</label>
              </div>
            </div>

            {formData.isDeal && (
              <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                <label className="text-sm font-semibold text-gray-300">Deal Price ($) *</label>
                <input
                  type="number"
                  name="dealPrice"
                  value={formData.dealPrice}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 bg-[#1A1F2C]/50 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500/50"
                  placeholder="Enter special deal price"
                />
              </div>
            )}

            <div className="flex gap-3 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </GlassCard>
      </div>
    </>
  );
};
