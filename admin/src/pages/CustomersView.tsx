import React, { useState } from 'react';
import { Users, Mail, TrendingUp, Trash2, ShieldAlert } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { CanAccess } from '../components/CanAccess';
import { useUsersQuery, useUpdateUserStatus, useUpdateUserRole, useDeleteUser } from '../hooks/user';
import { UserData as ICustomer } from '../types';

export const CustomersView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: response, isLoading, error } = useUsersQuery({
    search: searchQuery,
    status: statusFilter,
    page: currentPage,
    limit: 15
  });

  const updateStatusMutation = useUpdateUserStatus();
  const updateRoleMutation = useUpdateUserRole();
  const deleteMutation = useDeleteUser();

  const customers = response?.data?.users || (Array.isArray(response?.data) ? response.data : []);
  const totalItems = response?.data?.total || customers.length;
  const itemsPerPage = 15;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleStatusChange = (id: string, status: ICustomer['status']) => {
    updateStatusMutation.mutate({ id, status }, {
      onSuccess: () => {
        if (selectedCustomer?._id === id) setSelectedCustomer({ ...selectedCustomer, status });
      }
    });
  };

  const handleRoleChange = (id: string, role: 'user' | 'admin') => {
    if (window.confirm(`Are you sure you want to change this user's role to ${role}?`)) {
      updateRoleMutation.mutate({ id, role }, {
        onSuccess: () => {
          if (selectedCustomer?._id === id) setSelectedCustomer({ ...selectedCustomer, role });
        }
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to PERMANENTLY delete this user account? This action cannot be undone.')) {
      deleteMutation.mutate(id, {
        onSuccess: () => setIsDetailModalOpen(false)
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      Active: 'bg-green-500/10 text-green-400 border-green-500/20',
      Inactive: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      Suspended: 'bg-red-500/10 text-red-400 border-red-500/20',
    };
    return colors[status as keyof typeof colors] || colors.Inactive;
  };

  const tableColumns: TableColumn<ICustomer>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">{value}</span>
          {row.role === 'admin' && <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />}
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      render: (value) => <span className="text-xs text-gray-400 break-all">{value}</span>,
      width: '200px',
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(value)}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (value) => (
        <span className={`text-xs capitalize ${value === 'admin' ? 'text-amber-400' : 'text-gray-400'}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Join Date',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white">Customer Management</h1>
        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          View and manage all registered users and roles
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-white mt-2">{totalItems}</p>
            </div>
            <Users className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>
      </div>

      {error && <Alert type="error" message={(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || error.message || 'Failed to load users'} />}

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, email, or ID..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
            { label: 'Suspended', value: 'Suspended' },
          ]}
        />
      </div>

      <GlassCard className="overflow-hidden">
        <Table<ICustomer>
          columns={tableColumns}
          data={customers}
          onRowClick={(customer) => {
            setSelectedCustomer(customer);
            setIsDetailModalOpen(true);
          }}
          isLoading={isLoading}
        />
        {totalItems > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="User Details"
        size="lg"
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="text-white font-semibold mt-1">{selectedCustomer.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-white font-semibold mt-1 text-sm break-all">{selectedCustomer.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Role</p>
                  <p className={`text-sm font-semibold mt-1 capitalize ${selectedCustomer.role === 'admin' ? 'text-amber-400' : 'text-indigo-400'}`}>
                    {selectedCustomer.role}
                  </p>
                </div>
              </div>
            </div>

            <CanAccess requiredRole="admin">
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Manage Account</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <p className="text-xs text-gray-400">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {(['Active', 'Inactive', 'Suspended'] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(selectedCustomer._id, status)}
                          disabled={selectedCustomer.status === status || updateStatusMutation.isPending}
                          className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                            selectedCustomer.status === status
                              ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                              : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                          } disabled:opacity-50`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs text-gray-400">Update Role</p>
                    <div className="flex gap-2">
                       <button
                          onClick={() => handleRoleChange(selectedCustomer._id, 'user')}
                          disabled={selectedCustomer.role === 'user' || updateRoleMutation.isPending}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                            selectedCustomer.role === 'user' 
                              ? 'bg-indigo-500/30 text-indigo-300 border-indigo-500/50' 
                              : 'bg-white/5 text-gray-400 border-white/10'
                          } disabled:opacity-50`}
                        >
                          User
                        </button>
                        <button
                          onClick={() => handleRoleChange(selectedCustomer._id, 'admin')}
                          disabled={selectedCustomer.role === 'admin' || updateRoleMutation.isPending}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                            selectedCustomer.role === 'admin' 
                              ? 'bg-amber-500/30 text-amber-300 border-amber-500/50' 
                              : 'bg-white/5 text-gray-400 border-white/10'
                          } disabled:opacity-50`}
                        >
                          Admin
                        </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                  <button 
                    onClick={() => handleDelete(selectedCustomer._id)}
                    disabled={deleteMutation.isPending}
                    className="flex items-center text-red-400 hover:text-red-300 transition-colors text-xs font-semibold group"
                  >
                    <Trash2 className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                    Permanently Delete Account
                  </button>
                </div>
              </div>
            </CanAccess>
          </div>
        )}
      </Modal>
    </div>
  );
};
