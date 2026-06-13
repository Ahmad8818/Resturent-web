import React, { useState, useEffect } from 'react';
import api from '../config/api';
import { 
  Plus, Edit, Trash2, Calendar, Tag, ShieldCheck, 
  ToggleLeft, ToggleRight, Loader2, Sparkles, Percent, 
  HelpCircle, CheckCircle, AlertTriangle 
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Coupon {
  _id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  applicableOrderTypes: ('dinein' | 'takeaway' | 'online')[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  description?: string;
  branchId?: string;
}

export const CouponsView: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  // Form states
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED_AMOUNT'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState(0);
  const [minOrderAmount, setMinOrderAmount] = useState(0);
  const [maxDiscount, setMaxDiscount] = useState<number | undefined>(undefined);
  const [usageLimit, setUsageLimit] = useState<number | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [applicableOrderTypes, setApplicableOrderTypes] = useState<('dinein' | 'takeaway' | 'online')[]>(['dinein', 'takeaway', 'online']);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await api.get('/coupons');
      setCoupons(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to fetch coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => {
    setCode('');
    setDiscountType('PERCENTAGE');
    setDiscountValue(0);
    setMinOrderAmount(0);
    setMaxDiscount(undefined);
    setUsageLimit(undefined);
    setDescription('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setApplicableOrderTypes(['dinein', 'takeaway', 'online']);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleOpenEditModal = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setCode(coupon.code);
    setDiscountType(coupon.discountType);
    setDiscountValue(coupon.discountValue);
    setMinOrderAmount(coupon.minOrderAmount || 0);
    setMaxDiscount(coupon.maxDiscount);
    setUsageLimit(coupon.usageLimit);
    setDescription(coupon.description || '');
    setStartDate(new Date(coupon.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(coupon.endDate).toISOString().split('T')[0]);
    setApplicableOrderTypes(coupon.applicableOrderTypes);
    setShowEditModal(true);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscount,
        usageLimit,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        applicableOrderTypes,
      };
      await api.post('/coupons', data);
      toast.success('Coupon created successfully');
      setShowAddModal(false);
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleUpdateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoupon) return;
    try {
      const data = {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscount,
        usageLimit,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        applicableOrderTypes,
      };
      await api.patch(`/coupons/${selectedCoupon._id}`, data);
      toast.success('Coupon updated successfully');
      setShowEditModal(false);
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update coupon');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await api.delete(`/coupons/${id}`);
      toast.success('Coupon deleted successfully');
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete coupon');
    }
  };

  const handleToggleStatus = async (coupon: Coupon) => {
    try {
      await api.patch(`/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      toast.success(`Coupon ${!coupon.isActive ? 'activated' : 'deactivated'} successfully`);
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const toggleOrderType = (type: 'dinein' | 'takeaway' | 'online') => {
    if (applicableOrderTypes.includes(type)) {
      setApplicableOrderTypes(applicableOrderTypes.filter(t => t !== type));
    } else {
      setApplicableOrderTypes([...applicableOrderTypes, type]);
    }
  };

  if (loading && coupons.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Fetching coupons database...</p>
      </div>
    );
  }

  const activeCount = coupons.filter(c => c.isActive && new Date(c.endDate) > new Date()).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Percent className="w-8 h-8 text-indigo-400" />
            Coupon Management
          </h1>
          <p className="text-gray-400">Create and manage marketing promotions and discount campaigns.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
        >
          <Plus className="w-5 h-5" />
          Create Coupon
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">Total Campaigns</p>
            <p className="text-3xl font-bold text-white mt-1">{coupons.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Tag className="w-6 h-6" />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">Active Now</p>
            <p className="text-3xl font-bold text-green-400 mt-1">{activeCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">Total Redemptions</p>
            <p className="text-3xl font-bold text-purple-400 mt-1">
              {coupons.reduce((sum, c) => sum + c.usedCount, 0)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/2 text-left">
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Promo Code</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Discount</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Limits</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Redeemed</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Expires</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No promo codes created yet. Click "Create Coupon" to start a campaign.
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => {
                  const isExpired = new Date(coupon.endDate) < new Date();
                  return (
                    <tr key={coupon._id} className="hover:bg-white/2 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-bold text-white font-mono bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1 rounded-lg">
                          {coupon.code}
                        </span>
                        {coupon.description && (
                          <p className="text-gray-400 text-xs mt-1.5 line-clamp-1">{coupon.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-white">
                          {coupon.discountType === 'PERCENTAGE' 
                            ? `${coupon.discountValue}% Off` 
                            : `Rs ${coupon.discountValue} Off`}
                        </span>
                        <p className="text-gray-500 text-xs mt-0.5">
                          Min Order: Rs {coupon.minOrderAmount || 0}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        <p className="text-sm">
                          Limit: {coupon.usageLimit ? `${coupon.usageLimit} uses` : 'Unlimited'}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-300 font-semibold font-mono">
                        {coupon.usedCount}
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          {new Date(coupon.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(coupon)}
                          disabled={isExpired}
                          className="mx-auto flex items-center justify-center focus:outline-none transition-colors"
                        >
                          {coupon.isActive && !isExpired ? (
                            <div className="flex items-center gap-1 bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-2.5 py-1 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                              Active
                            </div>
                          ) : isExpired ? (
                            <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-2.5 py-1 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                              Expired
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 bg-gray-500/10 border border-gray-500/20 text-gray-400 text-xs px-2.5 py-1 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                              Disabled
                            </div>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleOpenEditModal(coupon)}
                            className="text-gray-400 hover:text-white transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCoupon(coupon._id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modals */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#0F1424] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/2">
              <h2 className="text-xl font-bold text-white">
                {showAddModal ? 'Create New Promo Campaign' : 'Edit Promo Campaign'}
              </h2>
              <button 
                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                className="text-gray-400 hover:text-white transition-colors font-semibold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={showAddModal ? handleCreateCoupon : handleUpdateCoupon} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Promo Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. SUMMER50"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white placeholder-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT')}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white"
                  >
                    <option value="PERCENTAGE" className='text-black'>Percentage (%)</option>
                    <option value="FIXED_AMOUNT" className='text-black'>Fixed Value (Rs)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Discount Value</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Min Order (Rs)</label>
                  <input
                    type="number"
                    min={0}
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Usage Limit (Total)</label>
                  <input
                    type="number"
                    min={1}
                    value={usageLimit || ''}
                    onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Unlimited"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white placeholder-gray-600"
                  />
                </div>
              </div>

              {discountType === 'PERCENTAGE' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Max Discount Cap (Rs)</label>
                  <input
                    type="number"
                    min={1}
                    value={maxDiscount || ''}
                    onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Unlimited"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white placeholder-gray-600"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Applicable Order Modes</label>
                <div className="flex gap-4 mt-2">
                  {['dinein', 'takeaway', 'online'].map((mode) => (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => toggleOrderType(mode as any)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border capitalize transition-all ${
                        applicableOrderTypes.includes(mode as any)
                          ? 'bg-indigo-600/25 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      {mode === 'dinein' ? 'Dine In' : mode === 'takeaway' ? 'Take Away' : 'Online Delivery'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Campaign Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Campaign details, terms & conditions..."
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:bg-white/10 rounded-xl outline-none text-white placeholder-gray-500 h-20 resize-none"
                />
              </div>

              <div className="border-t border-white/10 pt-4 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                  className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all"
                >
                  {showAddModal ? 'Launch Campaign' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
