import React, { useState, useEffect } from 'react';
import { Users, Mail, Calendar, TrendingUp } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { customerService, ICustomer } from '../services/customerService';
import { CanAccess } from '../components/CanAccess';

export const CustomersView = () => {
  const [customers, setCustomers] = useState<ICustomer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<ICustomer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const itemsPerPage = 15;

  // Fetch customers
  useEffect(() => {
    fetchCustomers();
  }, []);

  // Filter customers
  useEffect(() => {
    let filtered = customers.filter((customer) =>
      customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer._id?.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (statusFilter) {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }

    setFilteredCustomers(filtered);
    setCurrentPage(1);
  }, [searchQuery, statusFilter, customers]);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await customerService.getAllCustomers();
      // Filter only users (not admins)
      const usersOnly = data.filter((c: ICustomer) => c.role === 'user');
      setCustomers(usersOnly);
      setAlert(null);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to load customers' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (customerId: string, newStatus: 'Active' | 'Inactive' | 'Suspended') => {
    setIsLoading(true);
    try {
      await customerService.updateCustomerStatus(customerId, newStatus);
      setAlert({ type: 'success', message: `Customer status updated to ${newStatus}` });
      await fetchCustomers();
      setIsDetailModalOpen(false);
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to update customer' });
    } finally {
      setIsLoading(false);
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

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const activeCustomers = customers.filter((c) => c.status === 'Active').length;
  const suspendedCustomers = customers.filter((c) => c.status === 'Suspended').length;

  const tableColumns: TableColumn<ICustomer>[] = [
    {
      key: '_id',
      label: 'User ID',
      render: (value) => <span className="font-mono text-xs text-gray-400">{String(value).substring(0, 8)}...</span>,
      width: '100px',
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      render: (value) => <span className="text-xs text-gray-400 break-all">{value}</span>,
      width: '200px',
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => <span className="text-sm">{value || '-'}</span>,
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
      key: 'order_history',
      label: 'Orders',
      render: (value) => <span className="font-semibold text-indigo-400">{Array.isArray(value) ? value.length : 0}</span>,
    },
    {
      key: 'createdAt',
      label: 'Join Date',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Customer Management</h1>
        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          View and manage all registered customers
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Customers</p>
              <p className="text-2xl font-bold text-white mt-2">{customers.length}</p>
            </div>
            <Users className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Users</p>
              <p className="text-2xl font-bold text-green-400 mt-2">{activeCustomers}</p>
            </div>
            <Users className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Suspended</p>
              <p className="text-2xl font-bold text-red-400 mt-2">{suspendedCustomers}</p>
            </div>
            <Users className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Orders/Customer</p>
              <p className="text-2xl font-bold text-purple-400 mt-2">
                {customers.length > 0
                  ? (
                      customers.reduce((sum, c) => sum + (c.order_history?.length || 0), 0) / customers.length
                    ).toFixed(1)
                  : '0'}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>
      </div>

      {/* Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filters */}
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

      {/* Table */}
      <GlassCard className="overflow-hidden">
        <Table<ICustomer>
          columns={tableColumns}
          data={paginatedCustomers}
          onRowClick={(customer) => {
            setSelectedCustomer(customer);
            setIsDetailModalOpen(true);
          }}
          renderRowActions={(customer) => (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedCustomer(customer);
                  setIsDetailModalOpen(true);
                }}
                className="px-3 py-1 text-xs bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg transition-colors"
              >
                View Details
              </button>
            </div>
          )}
          isLoading={isLoading}
        />
        {filteredCustomers.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={filteredCustomers.length}
          />
        )}
      </GlassCard>

      {/* Customer Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Customer Details"
        size="lg"
      >
        {selectedCustomer && (
          <div className="space-y-6">
            {/* Personal Info */}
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
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-white font-semibold mt-1">{selectedCustomer.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">User ID</p>
                  <p className="text-white font-mono text-xs mt-1">{selectedCustomer._id}</p>
                </div>
              </div>
            </div>

            {/* Account Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Account Information</h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <p className="text-xs text-gray-400">Join Date</p>
                  <p className="text-white font-semibold mt-1">
                    {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Last Login</p>
                  <p className="text-white font-semibold mt-1">
                    {selectedCustomer.createdAt ? 'N/A' : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Total Orders</p>
                  <p className="text-white font-semibold mt-1 text-lg text-indigo-400">
                    {selectedCustomer.order_history?.length || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Current Status</p>
                  <p className={`text-white font-semibold mt-1 capitalize px-2 py-1 rounded text-sm inline-block border ${getStatusColor(selectedCustomer.status)}`}>
                    {selectedCustomer.status}
                  </p>
                </div>
              </div>
            </div>

            {/* Address Info */}
            {selectedCustomer.address && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase">Address</h3>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10 text-gray-300 text-sm space-y-1">
                  {selectedCustomer.address && (
                    <>
                      {selectedCustomer.address.street && <p>{selectedCustomer.address.street}</p>}
                      <p>
                        {selectedCustomer.address.city}, {selectedCustomer.address.state}{' '}
                        {selectedCustomer.address.zipCode}
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Status Management */}
            <CanAccess requiredRole="admin">
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white uppercase">Update Status</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['Active', 'Inactive', 'Suspended'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedCustomer._id, status)}
                      disabled={selectedCustomer.status === status || isLoading}
                      className={`py-2 px-3 rounded-lg font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        selectedCustomer.status === status
                          ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </CanAccess>

            {/* Timestamps */}
            <div className="pt-4 border-t border-white/10 text-xs text-gray-500 space-y-1">
              <p>Created: {new Date(selectedCustomer.createdAt).toLocaleString()}</p>
              <p>Last Updated: {new Date(selectedCustomer.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
