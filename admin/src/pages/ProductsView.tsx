import React, { useState } from 'react';
import { Plus, Edit, Trash2, Star, Loader2 } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { AddProductModal } from './AddProductModal';
import { useMenuQuery, useDeleteMenuItem } from '../hooks/menu';
import { IMenuItem } from '../types';
import { CanAccess } from '../components/CanAccess';
import { Alert } from '../components/Alert';
import toast from 'react-hot-toast';

const ProductSkeleton = () => (
  <GlassCard className="overflow-hidden animate-pulse">
    <div className="h-48 bg-white/5" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between">
        <div className="h-6 w-1/2 bg-white/10 rounded" />
        <div className="h-6 w-1/4 bg-white/10 rounded" />
      </div>
      <div className="h-4 w-3/4 bg-white/5 rounded" />
      <div className="pt-4 border-t border-white/10 flex justify-between">
        <div className="h-4 w-1/4 bg-white/5 rounded" />
        <div className="h-4 w-1/4 bg-white/5 rounded" />
      </div>
    </div>
  </GlassCard>
);

export const ProductsView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IMenuItem | null>(null);

  const { data: response, isLoading, error } = useMenuQuery();
  const deleteMutation = useDeleteMenuItem();

  const products = response || [];

  const handleDelete = async (id: string) => {
    console.log(id);
    // await deleteMutation.mutateAsync(id);
    try {
      await deleteMutation.mutateAsync(id);

    } catch (err) {
      // Error handled by mutation toast
    }
    // toast.success('Product deleted successfully');
    // if (window.confirm('Are you sure you want to delete this product?')) {
    //   deleteMutation.mutate(id);
    // }
  };

  const handleEdit = (product: IMenuItem) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Menu Products</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your restaurant offerings</p>
        </div>
        <CanAccess requiredRole={['admin', 'manager']}>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </button>
        </CanAccess>
      </div>

      {error && (
        <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to fetch products'} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <p className="text-gray-400">No products found. Start by adding one!</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product: IMenuItem) => (
            <GlassCard key={product._id} className="overflow-hidden group flex flex-col">
              <div className="h-48 relative overflow-hidden">
                <img
                  src={product.image.url}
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
                  <span className="text-lg font-bold text-indigo-400">₨{product.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-400 mb-4">
                  <span className="bg-white/10 px-2 py-0.5 rounded text-xs truncate max-w-[120px]">
                    {typeof product.category === 'object' ? product.category?.name : (product.category as string) || 'Uncategorized'}
                  </span>
                  <span className="mx-2">•</span>
                  <Star className="w-3 h-3 text-yellow-500 mr-1 fill-yellow-500 flex-shrink-0" /> {product.averageRating || 0}
                  
                  {/* {product.stock !== undefined && (
                    <>
                      <span className="mx-2">•</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        product.stock > 10 ? 'bg-emerald-500/20 text-emerald-400' :
                        product.stock > 0 ? 'bg-amber-500/20 text-amber-400' :
                        'bg-rose-500/20 text-rose-400'
                      }`}>
                        {product.stock === 9999 ? '∞ Stock' : `${product.stock} Left`}
                      </span>
                    </>
                  )} */}
                </div>

                <CanAccess requiredRole={['admin', 'manager']}>
                  <div className="mt-auto flex justify-between pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-sm text-gray-400 hover:text-white flex items-center transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-1" /> Edit
                    </button>
                    <button
                      onClick={() => product._id && handleDelete(product._id)}
                      disabled={deleteMutation.isPending}
                      className="text-sm text-gray-400 hover:text-rose-400 flex items-center transition-colors disabled:opacity-50"
                    >
                      {deleteMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-1" />
                      )}
                      Delete
                    </button>
                  </div>
                </CanAccess>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        product={editingProduct}
      />
    </div>
  );
};
