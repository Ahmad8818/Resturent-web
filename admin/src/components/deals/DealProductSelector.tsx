import React, { useState } from 'react';
import { useMenuQuery } from '../../hooks/menu';
import { IMenuItem } from '../../types';
import { Search, Plus, Minus, Check, Trash2 } from 'lucide-react';

interface SelectedProduct {
  productId: string;
  quantity: number;
  isFree: boolean;
  name: string;
  price: number;
  costPrice: number;
  image?: string;
}

interface DealProductSelectorProps {
  selectedProducts: SelectedProduct[];
  onChange: (products: SelectedProduct[]) => void;
  dealType: string;
}

export const DealProductSelector: React.FC<DealProductSelectorProps> = ({
  selectedProducts,
  onChange,
  dealType
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: menuItems = [], isLoading } = useMenuQuery();

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectProduct = (item: IMenuItem) => {
    const exists = selectedProducts.find(p => p.productId === item._id);
    if (exists) return;

    const newProduct: SelectedProduct = {
      productId: item._id,
      quantity: 1,
      isFree: false,
      name: item.name,
      price: item.price,
      costPrice: (item as any).costPrice || 0,
      image: item.image?.url
    };

    onChange([...selectedProducts, newProduct]);
  };

  const handleRemoveProduct = (productId: string) => {
    onChange(selectedProducts.filter(p => p.productId !== productId));
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const updated = selectedProducts.map(p => {
      if (p.productId === productId) {
        const newQty = Math.max(1, p.quantity + delta);
        return { ...p, quantity: newQty };
      }
      return p;
    });
    onChange(updated);
  };

  const handleToggleFree = (productId: string) => {
    const updated = selectedProducts.map(p => {
      if (p.productId === productId) {
        return { ...p, isFree: !p.isFree };
      }
      return p;
    });
    onChange(updated);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Product Search & List */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-white font-semibold text-lg mb-4">Available Products</h3>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-850 text-white pl-10 pr-4 py-2 rounded-lg border border-zinc-800 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none text-sm"
          />
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-zinc-500 text-sm">Loading products...</div>
        ) : filteredItems.length === 0 ? (
          <div className="py-8 text-center text-zinc-500 text-sm">No products found</div>
        ) : (
          <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
            {filteredItems.map((item) => {
              const isSelected = selectedProducts.some(p => p.productId === item._id);
              return (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-3 bg-zinc-850/50 hover:bg-zinc-800/50 rounded-lg border border-zinc-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded-lg bg-zinc-800"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500 text-xs font-semibold">
                        N/A
                      </div>
                    )}
                    <div>
                      <h5 className="text-white font-medium text-sm">{item.name}</h5>
                      <p className="text-zinc-500 text-xs mt-0.5">{item.price} PKR</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSelected}
                    onClick={() => handleSelectProduct(item)}
                    className={`p-1.5 rounded-lg border transition-all duration-200 ${
                      isSelected
                        ? 'bg-primary/10 border-primary/20 text-primary'
                        : 'bg-zinc-800 border-zinc-700 hover:border-zinc-600 text-zinc-300'
                    }`}
                  >
                    {isSelected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column: Selected Products Configuration */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col">
        <h3 className="text-white font-semibold text-lg mb-4">
          Selected Products ({selectedProducts.length})
        </h3>

        {selectedProducts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <p className="text-zinc-500 text-sm">No products selected yet.</p>
            <p className="text-zinc-600 text-xs mt-1">Select products from the left side panel.</p>
          </div>
        ) : (
          <div className="flex-1 max-h-96 overflow-y-auto space-y-3 pr-1">
            {selectedProducts.map((product) => (
              <div
                key={product.productId}
                className="p-4 bg-zinc-850 rounded-xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded-lg bg-zinc-800"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500 text-xs font-semibold">
                      N/A
                    </div>
                  )}
                  <div>
                    <h5 className="text-white font-medium text-sm">{product.name}</h5>
                    <p className="text-zinc-500 text-xs mt-0.5">Price: {product.price} PKR</p>
                    <p className="text-zinc-500 text-xs">Cost: {product.costPrice} PKR</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 justify-between sm:justify-end">
                  {/* Quantity Adjuster */}
                  <div className="flex items-center gap-2 bg-zinc-800 rounded-lg p-1 border border-zinc-700">
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(product.productId, -1)}
                      className="p-1 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-white text-sm font-semibold px-2 min-w-[20px] text-center">
                      {product.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(product.productId, 1)}
                      className="p-1 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Mark as Free Option (only relevant for Combo or BOGO) */}
                  {(dealType === 'COMBO' || dealType === 'BUY_GET') && (
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={product.isFree}
                        onChange={() => handleToggleFree(product.productId)}
                        className="rounded border-zinc-700 bg-zinc-800 text-primary focus:ring-0 w-4 h-4"
                      />
                      <span className="text-zinc-400 text-xs font-medium">Free</span>
                    </label>
                  )}

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(product.productId)}
                    className="p-2 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default DealProductSelector;
