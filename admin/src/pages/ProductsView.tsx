import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Star, Loader2 } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { AddProductModal } from './AddProductModal';
import { menuService, IMenuItem } from '../services/menuService';
import { CanAccess } from '../components/CanAccess';
import { Alert } from '../components/Alert';

export const ProductsView = () => {
  const [products, setProducts] = useState<IMenuItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await menuService.getAllMenuItems();
      setProducts(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await menuService.deleteMenuItem(id);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Menu Products</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your restaurant offerings</p>
        </div>
        <CanAccess requiredRole="admin">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </button>
        </CanAccess>
      </div>

      {error && (
        <Alert type="error" message={error} onClose={() => setError(null)} />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <p className="text-gray-400">No products found. Start by adding one!</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <GlassCard key={product._id} className="overflow-hidden group flex flex-col">
              <div className="h-48 relative overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1F2C] to-transparent opacity-80" />
                <div className="absolute top-3 right-3">
                  <StatusBadge status={product.isAvailable ? 'Active' : 'Inactive'} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-white leading-tight">{product.name}</h3>
                  <span className="text-lg font-bold text-indigo-400">${product.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-400 mb-4">
                  <span className="bg-white/10 px-2 py-0.5 rounded text-xs">
                    {typeof product.category === 'object' ? product.category.name : 'Uncategorized'}
                  </span>
                  <span className="mx-2">•</span>
                  <Star className="w-3 h-3 text-yellow-500 mr-1 fill-yellow-500" /> {product.averageRating || 0}
                </div>

                <CanAccess requiredRole="admin">
                  <div className="mt-auto flex justify-between pt-4 border-t border-white/10">
                    <button className="text-sm text-gray-400 hover:text-white flex items-center transition-colors">
                      <Edit className="w-4 h-4 mr-1" /> Edit
                    </button>
                    <button 
                      onClick={() => product._id && handleDelete(product._id)}
                      className="text-sm text-gray-400 hover:text-rose-400 flex items-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </button>
                  </div>
                </CanAccess>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      <AddProductModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          fetchProducts();
        }} 
      />
    </div>
  );
};
