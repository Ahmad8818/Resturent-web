import React, { useState } from 'react';
import { 
  UserPlus, Shield, MapPin, Mail, Phone, 
  Trash2, Search, Filter, Loader2, X, Check
} from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/Cards';
import { useUsersQuery, useCreateStaff, useDeleteUser } from '../hooks/user';
import { useBranchesQuery } from '../hooks/branch';
import { useAuth } from '../context/AuthContext';
import { UserData, IBranch } from '../types';
import toast from 'react-hot-toast';

export const StaffManagementView = () => {
  const { user: currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Queries
  const { data: userData, isLoading } = useUsersQuery({ role: 'admin,manager,kitchen,waiter,delivery' });
  const { data: branches = [] } = useBranchesQuery();
  
  // Mutations
  const createStaff = useCreateStaff();
  const deleteUser = useDeleteUser();

  const staff = userData?.data?.users || [];

  const handleCreateStaff = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      await createStaff.mutateAsync(data);
      setIsModalOpen(false);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      // Error handled by mutation
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to remove this staff member?')) {
      deleteUser.mutate(id);
    }
  };

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Staff Management</h1>
          <p className="text-gray-400 font-medium mt-1">
            {currentUser?.role === 'admin' 
              ? 'Oversee all restaurant personnel across all branches' 
              : `Manage staff for ${branches.find(b => b._id === currentUser?.branchId)?.name || 'your branch'}`}
          </p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
        >
          <UserPlus className="w-5 h-5 mr-2" /> Add Staff Member
        </button>
      </div>

      {/* Filters & Search */}
      <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-all flex items-center gap-2 font-bold text-xs uppercase">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
      </GlassCard>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse" />)
        ) : (
          filteredStaff.map((member) => (
            <StaffCard 
              key={member._id} 
              member={member} 
              onDelete={() => handleDelete(member._id)}
              branchName={branches.find(b => b._id === member.branchId)?.name || 'Unassigned'}
            />
          ))
        )}
      </div>

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <GlassCard className="relative w-full max-w-xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-white">Create New Staff</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                  <input name="name" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Email Address</label>
                  <input name="email" type="email" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Password</label>
                  <input name="password" type="password" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Role</label>
                  <select name="role" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
                    <option value="waiter">Waiter</option>
                    <option value="kitchen">Kitchen Staff</option>
                    <option value="delivery">Delivery Partner</option>
                    {currentUser?.role === 'admin' && <option value="manager">Branch Manager</option>}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Assigned Branch</label>
                {currentUser?.role === 'admin' ? (
                  <select name="branchId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
                    <option value="">Select a branch</option>
                    {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                  </select>
                ) : (
                  <div className="w-full px-4 py-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-300 font-bold flex items-center gap-2">
                    <Check className="w-4 h-4" /> 
                    Locked to: {branches.find(b => b._id === currentUser?.branchId)?.name || 'Your Branch'}
                    <input type="hidden" name="branchId" value={currentUser?.branchId} />
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                disabled={createStaff.isPending}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 mt-4 flex items-center justify-center gap-2"
              >
                {createStaff.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'CREATE ACCOUNT'}
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

const StaffCard = ({ member, onDelete, branchName }: { member: UserData, onDelete: () => void, branchName: string }) => {
  return (
    <GlassCard className="p-6 group relative overflow-hidden transition-all hover:translate-y-[-4px]">
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-indigo-600/5 rounded-full blur-[40px] group-hover:bg-indigo-600/10 transition-colors" />
      
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 flex items-center justify-center text-white font-black text-xl shadow-inner uppercase">
              {member.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white leading-tight">{member.name}</h3>
              <div className="flex items-center gap-1.5 mt-1 border border-white/5 bg-white/5 rounded px-1.5 py-0.5 w-fit">
                <Shield className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-black uppercase text-indigo-400 tracking-tighter">{member.role}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onDelete}
            className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 mt-auto">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
             <Mail className="w-3.5 h-3.5" /> {member.email}
          </div>
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
             <MapPin className="w-3.5 h-3.5" /> {branchName}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Active</span>
           </div>
           <button className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-white transition-colors">Details</button>
        </div>
      </div>
    </GlassCard>
  );
};
