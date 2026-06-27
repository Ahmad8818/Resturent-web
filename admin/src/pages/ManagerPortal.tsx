import React, { useState } from 'react';
import { Users, Clock, Calendar, FileText, DollarSign, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { GlassCard } from '../components/ui/Cards';
import { StaffManagementView } from './StaffManagementView';
import { AttendanceView } from './AttendanceView';
import { ShiftManagementView } from './ShiftManagementView';
import { LeaveManagementView } from './LeaveManagementView';
import { PayrollView } from './PayrollView';

type ManagerTab = 'staff' | 'attendance' | 'shifts' | 'leaves' | 'payroll' | 'dashboard';

export const ManagerPortal = () => {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const [activeTab, setActiveTab] = useState<ManagerTab>('dashboard');

  // Only managers and admins can access this portal
  if (user?.role !== 'manager' && user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <p className="text-red-400 font-bold">Access Denied: Manager role required</p>
      </div>
    );
  }

  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview & Quick Actions',
    },
    {
      id: 'staff',
      label: 'Staff Management',
      icon: Users,
      description: 'Manage staff profiles',
    },
    {
      id: 'attendance',
      label: 'Attendance',
      icon: Clock,
      description: 'Track daily attendance',
    },
    {
      id: 'shifts',
      label: 'Shift Scheduling',
      icon: Calendar,
      description: 'Manage shifts & assignments',
    },
    {
      id: 'leaves',
      label: 'Leave Requests',
      icon: FileText,
      description: 'Approve/reject leave requests',
    },
    {
      id: 'payroll',
      label: 'Payroll',
      icon: DollarSign,
      description: 'Handle advances & payouts',
    },
  ] as const;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          Manager Portal
        </h1>
        <p className="text-gray-400 font-medium mt-1">
          Branch: {selectedBranchId === 'all' ? 'All Branches (Restaurant Scope)' : `Branch ${selectedBranchId}`}
        </p>
      </div>
      

      {/* Tab Navigation */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ManagerTab)}
              className={`p-4 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30'
                  : 'bg-white/5 border border-white/10 hover:bg-white/10'
              }`}
            >
              <Icon className={`w-6 h-6 mx-auto mb-2 ${isActive ? 'text-white' : 'text-gray-400'}`} />
              <p className={`text-xs font-bold uppercase tracking-widest ${isActive ? 'text-white' : 'text-gray-400'}`}>
                {tab.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="min-h-[600px]">
        {activeTab === 'dashboard' && <ManagerDashboard />}
        {activeTab === 'staff' && <StaffManagementView />}
        {activeTab === 'attendance' && <AttendanceView />}
        {activeTab === 'shifts' && <ShiftManagementView />}
        {activeTab === 'leaves' && <LeaveManagementView />}
        {activeTab === 'payroll' && <PayrollView />}
      </div>
    </div>
  );
};

// Manager Dashboard Overview
const ManagerDashboard = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Staff" value="24" trend="+2 this month" icon="👥" />
        <StatCard title="Present Today" value="22" trend="91.7% attendance" icon="✓" />
        <StatCard title="Pending Leaves" value="3" trend="Awaiting approval" icon="📋" />
        <StatCard title="Pending Advances" value="₨45,000" trend="5 requests" icon="💰" />
      </div>

      <GlassCard className="p-8">
        <h2 className="text-2xl font-black text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-xl hover:bg-indigo-500/20 transition-all text-left">
            <p className="font-bold text-white">Add Staff</p>
            <p className="text-xs text-gray-400 mt-1">Create new staff profile</p>
          </button>
          <button className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition-all text-left">
            <p className="font-bold text-white">Mark Attendance</p>
            <p className="text-xs text-gray-400 mt-1">Update today's records</p>
          </button>
          <button className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-all text-left">
            <p className="font-bold text-white">Approve Leaves</p>
            <p className="text-xs text-gray-400 mt-1">Review pending requests</p>
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

const StatCard = ({ title, value, trend, icon }: { title: string; value: string; trend: string; icon: string }) => (
  <GlassCard className="p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{title}</p>
        <p className="text-3xl font-black text-white mt-2">{value}</p>
        <p className="text-gray-500 text-xs mt-2">{trend}</p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </GlassCard>
);
