import React, { useMemo, useState } from 'react';
import { useBranch } from '../context/BranchContext';
import { 
  TrendingUp, Utensils, CreditCard, ShieldAlert, Printer, Download, Clock,
  Calendar, ChevronDown, Filter, FileSpreadsheet, RefreshCw, Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  useSalesReportQuery, useProductReportQuery, usePaymentReportQuery, 
  useKitchenReportQuery, useFraudReportQuery, useInventoryBatchReportQuery
} from '../hooks/reports';
import { GlassCard } from '../components/ui/Cards';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

// New Advanced Report Components
import { FraudDetectionReport } from './Reports/FraudDetectionReport';
import { PaymentSalesAnalysis } from './Reports/PaymentSalesAnalysis';
import { InventoryWasteReport } from './Reports/InventoryWasteReport';
import { MultiBranchReport } from './Reports/MultiBranchReport';
import { EmployeePerformanceReport } from './Reports/EmployeePerformanceReport';
import { ReportCsvButton } from './Reports/ReportCsvButton';

export const ReportsView: React.FC = () => {
  const { user } = useAuth();
  const { selectedBranchId} = useBranch();
  // Tab states
  const [activeTab, setActiveTab] = useState<'sales' | 'products' | 'payments' | 'kitchen' | 'fraud' | 'fraud_adv' | 'payment_sales' | 'inventory_waste' | 'multi_branch' | 'employee_perf' | 'fifo_batches'>('sales');

  // Filter states
  const [fromDate, setFromDate] = useState<string>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [toDate, setToDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [orderType, setOrderType] = useState<'dinein' | 'takeaway' | 'online' | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'STRIPE' | 'BANK' | ''>('');

  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('ALL');
  // const reportFilters = {
  //   fromDate,
  //   toDate,
  //   ...(orderType && { orderType }),
  //   ...(paymentMethod && { paymentMethod })
  // };
const reportFilters = useMemo(()=>({

  branchId:selectedBranchId,


  fromDate,


  toDate,


  ...(orderType && {
    orderType
  }),


  ...(paymentMethod && {
    paymentMethod
  })


}),[
 selectedBranchId,
 fromDate,
 toDate,
 orderType,
 paymentMethod
]);

  // Queries
  const salesQuery = useSalesReportQuery(reportFilters);
  const productsQuery = useProductReportQuery(reportFilters);
  const paymentsQuery = usePaymentReportQuery(reportFilters);
  const kitchenQuery = useKitchenReportQuery(reportFilters);
  const fraudQuery = useFraudReportQuery(reportFilters, user?.role === 'admin');
  // const inventoryBatchQuery = useInventoryBatchReportQuery();
  const inventoryBatchQuery =
useInventoryBatchReportQuery(
 selectedBranchId
);

  // Utility to handle export to CSV
  const handleExportCSV = (filename: string, headers: string[], rows: string[][]) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle printing page
  const handlePrint = () => {
    window.print();
  };

  const PIE_COLORS = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#EF4444'];
const filteredAuditLogs = (fraudQuery.data?.auditLogs ?? []).filter(log => {
  // 1. Filter by Action Type
  const matchesAction = auditActionFilter === 'ALL' || log.action === auditActionFilter;

  // 2. Filter by Search Query (Message, Resource ID, or Performed By Name)
  const searchLower = auditSearch.toLowerCase();
  const matchesSearch = 
    (log.details?.message || '').toLowerCase().includes(searchLower) ||
    (log.resourceId || '').toLowerCase().includes(searchLower) ||
    (log.performedBy?.name || '').toLowerCase().includes(searchLower);

  return matchesAction && matchesSearch;
});

// Extract unique actions dynamically to populate our filter dropdown automatically
const uniqueActions = Array.from(
  new Set((fraudQuery.data?.auditLogs ?? []).map(log => log.action))
);
  return (
    <div className="space-y-6">
      {/* Printable Report Header */}
      <div className="hidden print:block text-black mb-8 border-b pb-4">
        <h1 className="text-3xl font-extrabold text-center tracking-tight">DinOra ERP Reports</h1>
        <p className="text-center text-sm text-gray-600 mt-1">Operational Intelligence Summary Ledger</p>
        <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
          <div>
            <p><strong>Report Type:</strong> {activeTab.toUpperCase()}</p>
            <p><strong>Date Scope:</strong> {fromDate} to {toDate}</p>
          </div>
          <div className="text-right">
            <p><strong>Generated By:</strong> {user?.name} ({user?.role})</p>
            <p><strong>Timestamp:</strong> {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Interactive UI Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-indigo-400" />
            DinOra Reports & intelligence
          </h1>
          <p className="text-slate-400">Enterprise operational reports, financial metrics, and fraud intelligence log context.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all"
          >
            <Printer className="w-4 h-4 text-indigo-400" />
            Print Report
          </button>
          
          <button
            onClick={() => {
              if (activeTab === 'sales' && salesQuery.data) {
                const summary = salesQuery.data.summary;
                handleExportCSV('sales_report', 
                  ['Metric', 'Value'],
                  [
                    ['Total Sales', summary.totalSales.toString()],
                    ['Sub Total', summary.subTotal.toString()],
                    ['Tax Collected', summary.tax.toString()],
                    ['Delivery Fees', summary.deliveryFee.toString()],
                    ['Discounts Extended', summary.discountAmount.toString()],
                    ['Total Orders', summary.orderCount.toString()]
                  ]
                );
              } else if (activeTab === 'products' && productsQuery.data) {
                handleExportCSV('product_metrics',
                  ['Product Name', 'Quantity Sold', 'Revenue Generated', 'COGS', 'Net Profit'],
                  productsQuery.data.map(p => [
                    p.productName,
                    p.quantitySold.toString(),
                    p.revenueGenerated.toString(),
                    p.cogs.toString(),
                    p.netProfit.toString()
                  ])
                );
              } else if (activeTab === 'payments' && paymentsQuery.data) {
                handleExportCSV('payment_methods',
                  ['Payment Method', 'Total Sales', 'Orders Count'],
                  paymentsQuery.data.map(p => [p.paymentMethod, p.totalAmount.toString(), p.orderCount.toString()])
                );
              } else if (activeTab === 'kitchen' && kitchenQuery.data) {
                const k = kitchenQuery.data;
                handleExportCSV('kitchen_performance',
                  ['Average Prep Time (min)', 'Max Prep Time (min)', 'Min Prep Time (min)', 'Total Orders'],
                  [[k.averagePrepTime.toFixed(2), k.maxPrepTime.toFixed(2), k.minPrepTime.toFixed(2), k.totalKitchenOrders.toString()]]
                );
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)]"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Global Query Filters */}
      <div className="space-y-4 print:hidden">
        <div className="flex gap-2">
          <button onClick={() => {
            const today = new Date().toISOString().split('T')[0];
            setFromDate(today); setToDate(today);
          }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white transition-colors">Today</button>
          <button onClick={() => {
            const today = new Date();
            const last7 = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            setFromDate(last7.toISOString().split('T')[0]); setToDate(today.toISOString().split('T')[0]);
          }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white transition-colors">Last 7 Days</button>
          <button onClick={() => {
            const today = new Date();
            const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
            setFromDate(lastMonth.toISOString().split('T')[0]); setToDate(today.toISOString().split('T')[0]);
          }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white transition-colors">Last 30 Days</button>
        </div>
        <GlassCard className="p-5 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">From Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full bg-[#111827] border border-white/10 rounded-xl px-10 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">To Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full bg-[#111827] border border-white/10 rounded-xl px-10 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Order Type</label>
          <select
            value={orderType}
            onChange={(e: any) => setOrderType(e.target.value)}
            className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="dinein">Dine-In</option>
            <option value="takeaway">Takeaway</option>
            <option value="online">Online</option>
          </select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e: any) => setPaymentMethod(e.target.value)}
            className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            <option value="">All Methods</option>
            <option value="COD">Cash on Delivery</option>
            <option value="STRIPE">Stripe (Card)</option>
            <option value="BANK">Bank Transfer</option>
          </select>
        </div>
      </GlassCard>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 gap-1 overflow-x-auto print:hidden scrollbar-hide [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'sales' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          <TrendingUp className="w-4 h-4" />
          Sales Ledger
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'products' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          <Utensils className="w-4 h-4" />
          Product Profitability
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'payments' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          <CreditCard className="w-4 h-4" />
          Payment Mix
        </button>
        <button
          onClick={() => setActiveTab('kitchen')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'kitchen' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          <Clock className="w-4 h-4" />
          Kitchen Speeds
        </button>
        {user?.role === 'admin' && (
          <>
            <button
              onClick={() => setActiveTab('fraud')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'fraud' ? 'border-red-500 text-red-400 bg-red-500/5' : 'border-transparent text-slate-400 hover:text-red-400'}`}
            >
              <ShieldAlert className="w-4 h-4" />
              Fraud Intelligence
            </button>
            <button
              onClick={() => setActiveTab('fraud_adv')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'fraud_adv' ? 'border-red-500 text-red-400 bg-red-500/5' : 'border-transparent text-slate-400 hover:text-red-400'}`}
            >
              <ShieldAlert className="w-4 h-4" />
              Fraud Analysis (Voids)
            </button>
            <button
              onClick={() => setActiveTab('payment_sales')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'payment_sales' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
            >
              <CreditCard className="w-4 h-4" />
              Reconciliation
            </button>
            <button
              onClick={() => setActiveTab('inventory_waste')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'inventory_waste' ? 'border-orange-500 text-orange-400 bg-orange-500/5' : 'border-transparent text-slate-400 hover:text-orange-400'}`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Waste & Par Levels
            </button>
            <button
              onClick={() => setActiveTab('multi_branch')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'multi_branch' ? 'border-indigo-500 text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
            >
              <TrendingUp className="w-4 h-4" />
              Regional Compare
            </button>
            <button
              onClick={() => setActiveTab('employee_perf')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'employee_perf' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-transparent text-slate-400 hover:text-emerald-400'}`}
            >
              <Users className="w-4 h-4" />
              Staff Performance
            </button>
            <button
              onClick={() => setActiveTab('fifo_batches')}
              className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 border-b-2 font-medium text-sm transition-all ${activeTab === 'fifo_batches' ? 'border-cyan-500 text-cyan-400 bg-cyan-500/5' : 'border-transparent text-slate-400 hover:text-cyan-400'}`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              FIFO Stock Batches
            </button>
          </>
        )}
      </div>

      {/* Tabs Content */}
      <div className="space-y-6">
        
        {/* Sales Ledger */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            {salesQuery.isLoading ? (
              <div className="text-center py-12 text-slate-400">Querying transaction log databases...</div>
            ) : salesQuery.data ? (
              <>
                <div className="flex justify-end"><ReportCsvButton report="sales" filters={reportFilters} /></div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Total Revenue</span>
                    <span className="text-lg font-bold text-indigo-400 mt-1 block">Rs {salesQuery.data.summary.totalSales.toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Sub Total</span>
                    <span className="text-lg font-bold text-white mt-1 block">Rs {salesQuery.data.summary.subTotal.toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Tax Extended</span>
                    <span className="text-lg font-bold text-white mt-1 block">Rs {salesQuery.data.summary.tax.toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Delivery Fees</span>
                    <span className="text-lg font-bold text-white mt-1 block">Rs {salesQuery.data.summary.deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Discounts Availed</span>
                    <span className="text-lg font-bold text-red-400 mt-1 block">Rs {salesQuery.data.summary.discountAmount.toLocaleString()}</span>
                  </div>
                  {/* FIFO Cost & Profit KPIs */}
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <span className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold block">COGS (FIFO)</span>
                    <span className="text-lg font-bold text-amber-400 mt-1 block">Rs {(salesQuery.data.summary.totalCost ?? 0).toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold block">Net Profit</span>
                    <span className={`text-lg font-bold mt-1 block ${(salesQuery.data.summary.profit ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>Rs {(salesQuery.data.summary.profit ?? 0).toLocaleString()}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Paid Orders Count</span>
                    <span className="text-lg font-bold text-green-400 mt-1 block">{salesQuery.data.summary.orderCount}</span>
                  </div>
                </div>

                <GlassCard className="p-6 print:hidden">
                  <h3 className="text-lg font-semibold text-white mb-6">Daily Sales Revenue Velocity</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={salesQuery.data.trend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="date" stroke="#64748b" tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                        <Line type="monotone" dataKey="revenue" name="Revenue (Rs)" stroke="#6366F1" strokeWidth={3} dot={{ fill: '#1A1F2C', stroke: '#6366F1', strokeWidth: 2, r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>
              </>
            ) : null}
          </div>
        )}

        {/* Product Profitability */}
       {activeTab === 'products' && (
  <div className="space-y-6">
    {productsQuery.isLoading ? (
      <div className="text-center py-12 text-slate-400">Compiling item aggregation matrices...</div>
    ) : productsQuery.data ? (
      <>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-white mb-6">Sales Volume by Menu Item</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productsQuery.data.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="productName" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="quantitySold" name="Qty Sold" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-white mb-6">Top Product Profit Margins</h3>
            <div className="space-y-4">
              {productsQuery.data.slice(0, 5).map((item, idx) => (
                <div key={item.productId} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-white">{item.productName}</p>
                    <p className="text-xs text-slate-400">Sold: {item.quantitySold}</p>
                  </div>
                  <div className="text-right">
                    {/* Updated Color Logic */}
                    <p className={`text-sm font-bold ${item.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      Rs {item.netProfit.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500">Margin: {((item.netProfit / (item.revenueGenerated || 1)) * 100).toFixed(0)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <div className="overflow-x-auto bg-[#1A1F2C]/50 border border-white/5 rounded-2xl">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-left bg-white/2">
                <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">Qty Sold</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Revenue</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Cost (COGS)</th>
                <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Net Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-sm">
              {productsQuery.data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No transactions matched selected criteria.</td>
                </tr>
              ) : (
                productsQuery.data.map(p => (
                  <tr key={p.productId} className="hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4 font-sans font-semibold text-white">{p.productName}</td>
                    <td className="px-6 py-4 text-center text-slate-300">{p.quantitySold}</td>
                    <td className="px-6 py-4 text-right text-slate-300">Rs {p.revenueGenerated.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-red-400">Rs {p.cogs.toLocaleString()}</td>
                    {/* Updated Color Logic */}
                    <td className={`px-6 py-4 text-right font-bold ${p.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      Rs {p.netProfit.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </>
    ) : null}
  </div>
)}

        {/* Payment Mix */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            {paymentsQuery.isLoading ? (
              <div className="text-center py-12 text-slate-400">Analyzing gateway parameters...</div>
            ) : paymentsQuery.data ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* <GlassCard className="p-6 flex flex-col items-center print:hidden">
                  <h3 className="text-lg font-semibold text-white self-start mb-6">Payment Gateway Distribution</h3>
                  <div className="w-full h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={paymentsQuery.data}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="totalAmount"
                          nameKey="paymentMethod"
                        >
                          {paymentsQuery.data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip contentStyle={{ backgroundColor: '#1A1F2C', borderColor: '#ffffff10', borderRadius: '8px', color: '#fff' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard> */}
                <GlassCard className="p-6 flex flex-col items-center print:hidden">
  <h3 className="text-lg font-semibold text-white self-start mb-6">
    Payment Gateway Distribution
  </h3>
  
  <div className="w-full h-80">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={paymentsQuery.data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey="totalAmount"
          nameKey="paymentMethod"
        >
          {/* Added ?. to safely handle loading/undefined state arrays */}
          {paymentsQuery.data?.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={PIE_COLORS[index % PIE_COLORS.length]} 
            />
          ))}
        </Pie>
        
        {/* Fixed: Forces text elements to render white inside the dark container */}
        <RechartsTooltip 
          contentStyle={{ 
            backgroundColor: '#1A1F2C', 
            borderColor: '#ffffff10', 
            borderRadius: '8px' 
          }} 
          itemStyle={{ color: '#fff' }} 
          labelStyle={{ color: '#fff' }}
        />
        
        {/* Style the legend labels to clear gray/white so they don't look muddy */}
        <Legend wrapperStyle={{ color: '#94a3b8' }} />
      </PieChart>
    </ResponsiveContainer>
  </div>
</GlassCard>

                <div className="overflow-x-auto bg-[#1A1F2C]/50 border border-white/5 rounded-2xl h-fit">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-left bg-white/2">
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Method</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">Tx Count</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Settled Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-sm">
                      {paymentsQuery.data.map((p, idx) => (
                        <tr key={p.paymentMethod} className="hover:bg-white/2 transition-colors">
                          <td className="px-6 py-4 font-sans font-semibold text-white flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                            {p.paymentMethod}
                          </td>
                          <td className="px-6 py-4 text-center text-slate-300">{p.orderCount}</td>
                          <td className="px-6 py-4 text-right text-green-400 font-bold">Rs {p.totalAmount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Kitchen Speeds */}
        {activeTab === 'kitchen' && (
          <div className="space-y-6">
            {kitchenQuery.isLoading ? (
              <div className="text-center py-12 text-slate-400">Loading preparing analytics...</div>
            ) : kitchenQuery.data ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">Average Cook Time</span>
                    <span className="text-3xl font-extrabold text-indigo-400">{kitchenQuery.data.averagePrepTime.toFixed(1)} mins</span>
                  </div>
                  <div className="p-5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">Peak Ticket prep Duration</span>
                    <span className="text-3xl font-extrabold text-red-400">{kitchenQuery.data.maxPrepTime.toFixed(1)} mins</span>
                  </div>
                  <div className="p-5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">Fastest Prep Time</span>
                    <span className="text-3xl font-extrabold text-green-400">{kitchenQuery.data.minPrepTime.toFixed(1)} mins</span>
                  </div>
                  <div className="p-5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">Kitchen Ticket Count</span>
                    <span className="text-3xl font-extrabold text-white">{kitchenQuery.data.totalKitchenOrders}</span>
                  </div>
                </div>

                <GlassCard className="p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
                  <h4 className="text-lg font-semibold text-white mb-2">Kitchen Performance Assessment</h4>
                  <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
                    Cook speeds measure the duration between a Chef clicking <strong className="text-slate-200">Start Preparing</strong> and the ticket being flagged as <strong className="text-slate-200">Ready</strong>. 
                    Target kitchen SLA is <strong>15.0 minutes</strong> per order ticket.
                  </p>
                </GlassCard>
              </>
            ) : null}
          </div>
        )}

        {/* Fraud Intelligence */}
        {activeTab === 'fraud' && user?.role === 'admin' && (
          <div className="space-y-6">
            {fraudQuery.isLoading ? (
              <div className="text-center py-12 text-slate-400">Searching transaction heuristics for compliance violations...</div>
            ) : fraudQuery.data ? (
              <>
                {/* Suspicious Discount Thresholds */}
                <div className="p-6 bg-[#EF4444]/5 border border-[#EF4444]/10 rounded-2xl">
                  <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5" />
                    High Discount Threshold Violation Alert (&gt; 40%)
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                          <th className="px-6 py-3">Order Code</th>
                          <th className="px-6 py-3">Subtotal</th>
                          <th className="px-6 py-3">Applied Discount</th>
                          <th className="px-6 py-3">Discount Ratio</th>
                          <th className="px-6 py-3">Processed By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-sm">
                        {fraudQuery.data.suspiciousDiscounts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No discount violations flagged in the query scope.</td>
                          </tr>
                        ) : (
                          fraudQuery.data.suspiciousDiscounts.map(d => (
                            <tr key={d._id} className="hover:bg-white/2">
                              <td className="px-6 py-4 font-mono font-bold text-white">{d.orderCode}</td>
                              <td className="px-6 py-4 font-mono text-slate-300">Rs {d.subTotal}</td>
                              <td className="px-6 py-4 font-mono text-red-400 font-semibold">Rs {d.discountAmount}</td>
                              <td className="px-6 py-4 text-red-500 font-bold">{(d.discountRatio * 100).toFixed(0)}%</td>
                              <td className="px-6 py-4 font-sans text-slate-300">{d.createdBy?.name || 'Customer App'} ({d.createdBy?.role || 'Guest'})</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Audit Logs */}
                {/* <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <h3 className="text-lg font-bold text-white mb-4">Secured Operational Audit Logs</h3>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                     {(fraudQuery.data?.auditLogs?.length ?? 0) === 0 ? (
                       <p className="text-center py-8 text-slate-500">No write operations tracked.</p>
                     ) : (
                       (fraudQuery.data?.auditLogs ?? []).map(log => (
                         <div key={log._id} className="p-4 bg-white/2 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between gap-3 text-sm">
                           <div className="space-y-1">
                             <span className="font-semibold text-indigo-400 uppercase text-[10px] tracking-widest">{log.action}</span>
                             <p className="text-slate-200">{log.details?.message || `Modified ${log.resourceType}`}</p>
                             <p className="text-[11px] text-slate-500">Resource ID: {log.resourceId}</p>
                           </div>
                           <div className="text-left md:text-right text-xs">
                             <p className="text-slate-300">{log.performedBy?.name} ({log.performedBy?.role})</p>
                             <p className="text-slate-500 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                           </div>
                         </div>
                       ))
                     )}
                  </div>
                </div> */}
                {/* Audit Logs */}
<div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <h3 className="text-lg font-bold text-white">Secured Operational Audit Logs</h3>
    
    {/* Filter Toolbar */}
    <div className="flex flex-wrap items-center gap-2">
      {/* Search Input */}
      <input 
        type="text"
        placeholder="Search logs..."
        value={auditSearch}
        onChange={(e) => setAuditSearch(e.target.value)}
        className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors w-full sm:w-48"
      />

      {/* Action Dropdown */}
      <select
        value={auditActionFilter}
        onChange={(e) => setAuditActionFilter(e.target.value)}
        className="px-3 py-1.5 bg-[#1e293b] border border-white/10 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
      >
        <option value="ALL">All Actions</option>
        {uniqueActions.map(action => (
          <option key={action} value={action}>{action}</option>
        ))}
      </select>
    </div>
  </div>

  {/* Filtered Logs Container */}
  <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
     {filteredAuditLogs.length === 0 ? (
       <p className="text-center py-8 text-slate-500">
         { (fraudQuery.data?.auditLogs?.length ?? 0) === 0 ? "No write operations tracked." : "No logs match your filter criteria." }
       </p>
     ) : (
       filteredAuditLogs.map(log => (
         <div key={log._id} className="p-4 bg-white/2 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between gap-3 text-sm">
           <div className="space-y-1">
             <span className="font-semibold text-indigo-400 uppercase text-[10px] tracking-widest">{log.action}</span>
             <p className="text-slate-200">{log.details?.message || `Modified ${log.resourceType}`}</p>
             <p className="text-[11px] text-slate-500">Resource ID: {log.resourceId}</p>
           </div>
           <div className="text-left md:text-right text-xs">
             <p className="text-slate-300">{log.performedBy?.name} ({log.performedBy?.role})</p>
             <p className="text-slate-500 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
           </div>
         </div>
       ))
     )}
  </div>
</div>
              </>
            ) : null}
          </div>
        )}

        {/* NEW ADVANCED REPORTS */}
        {activeTab === 'fraud_adv' && <FraudDetectionReport filters={reportFilters} />}
        {activeTab === 'payment_sales' && <PaymentSalesAnalysis filters={reportFilters} />}
        {activeTab === 'inventory_waste' && <InventoryWasteReport filters={reportFilters} />}
        {activeTab === 'multi_branch' && <MultiBranchReport filters={reportFilters} />}
        {activeTab === 'employee_perf' && <EmployeePerformanceReport filters={reportFilters} />}

        {/* FIFO Stock Batches */}
        {activeTab === 'fifo_batches' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                  FIFO Inventory Batch Ledger
                </h2>
                <p className="text-sm text-slate-400 mt-1">Active stock batches ordered oldest-first — this is the FIFO deduction sequence.</p>
              </div>
              <button
                onClick={() => inventoryBatchQuery.refetch()}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>

            {inventoryBatchQuery.isLoading ? (
              <div className="text-center py-12 text-slate-400">Loading FIFO batch data...</div>
            ) : inventoryBatchQuery.data && inventoryBatchQuery.data.length > 0 ? (
              <GlassCard className="overflow-hidden border-white/5 bg-white/[0.01]">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-left bg-white/2">
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Item Name</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">SKU</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Batch Age</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Remaining Qty</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Cost/Unit (Rs)</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Batch Value (Rs)</th>
                        <th className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Added On</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                      {inventoryBatchQuery.data.map((batch, idx) => {
                        const batchAge = Math.floor((Date.now() - new Date(batch.createdAt).getTime()) / (1000 * 60 * 60 * 24));
                        const isOld = batchAge > 30;
                        const isMedium = batchAge > 14 && !isOld;
                        return (
                          <tr key={`${batch._id}-${batch.batchId}-${idx}`} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-5 py-4 font-semibold text-white">{batch.name}</td>
                            <td className="px-5 py-4 text-slate-400 font-mono text-xs">{batch.sku}</td>
                            <td className="px-5 py-4 text-center">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                isOld ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                isMedium ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {batchAge === 0 ? 'Today' : `${batchAge}d old`}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right font-mono font-bold text-cyan-400">{batch.remainingQty.toFixed(2)}</td>
                            <td className="px-5 py-4 text-right font-mono text-slate-300">{batch.costPrice.toLocaleString()}</td>
                            <td className="px-5 py-4 text-right font-mono font-semibold text-indigo-400">{batch.totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                            <td className="px-5 py-4 text-center text-xs text-slate-400">{new Date(batch.createdAt).toLocaleDateString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-white/10 bg-white/[0.02]">
                        <td colSpan={5} className="px-5 py-3 text-sm font-semibold text-slate-300">Total Inventory Value</td>
                        <td className="px-5 py-3 text-right font-bold text-indigo-400 font-mono">
                          Rs {inventoryBatchQuery.data.reduce((sum, b) => sum + b.totalValue, 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-12 text-center border-white/5">
                <FileSpreadsheet className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No active FIFO batches found. Add stock via the Inventory → Restock panel to begin tracking.</p>
              </GlassCard>
            )}
          </div>
        )}

      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          aside, header, nav, .print\\:hidden {
            display: none !important;
          }
          main {
            margin: 0 !important;
            padding: 0 !important;
          }
          .max-w-7xl {
            max-width: 100% !important;
          }
        }
      `}} />
      </div>
    </div>
  );
};
