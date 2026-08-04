import React, { useState, useMemo } from 'react';
import { Search, Filter, RefreshCw, Calendar, TrendingUp, FileText, Download, Printer, Eye, DollarSign, CreditCard, ChevronUp, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Invoice, PaymentMethod, StatsSummary, StoreSettings } from '../types';
import { calculateStats, formatCurrency } from '../utils/storage';

interface HistoryStatsProps {
  invoices: Invoice[];
  settings: StoreSettings;
  onRefresh: () => void;
  onSelectInvoice: (invoice: Invoice) => void;
  isLoading?: boolean;
}

export const HistoryStats: React.FC<HistoryStatsProps> = ({
  invoices,
  settings,
  onRefresh,
  onSelectInvoice,
  isLoading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'WEEK' | 'MONTH'>('ALL');
  const [sortField, setSortField] = useState<'timestamp' | 'totalAmount'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Compute live stats summary
  const stats = useMemo(() => calculateStats(invoices), [invoices]);

  // Filter and sort invoices
  const filteredInvoices = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];

    const now = new Date();
    const monthStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;

    return invoices
      .filter(inv => {
        // Search filter
        const matchSearch =
          !searchTerm.trim() ||
          inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.customerMobile.includes(searchTerm) ||
          inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase());

        // Payment method filter
        const matchPayment = paymentFilter === 'ALL' || inv.paymentMethod === paymentFilter;

        // Date range filter
        let matchDate = true;
        if (dateFilter === 'TODAY') {
          matchDate = inv.date === todayStr;
        } else if (dateFilter === 'WEEK') {
          matchDate = inv.date >= weekAgoStr;
        } else if (dateFilter === 'MONTH') {
          matchDate = inv.date.startsWith(monthStr);
        }

        return matchSearch && matchPayment && matchDate;
      })
      .sort((a, b) => {
        let valA = a[sortField] || 0;
        let valB = b[sortField] || 0;
        if (sortDirection === 'asc') {
          return valA > valB ? 1 : -1;
        } else {
          return valA < valB ? 1 : -1;
        }
      });
  }, [invoices, searchTerm, paymentFilter, dateFilter, sortField, sortDirection]);

  const toggleSort = (field: 'timestamp' | 'totalAmount') => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* Top Title & Refresh Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Sales History & Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time billing activity logs and financial metrics
          </p>
        </div>

        <button
          id="refresh-stats-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 w-full sm:w-auto bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-all shadow-2xs active:scale-98 min-h-[40px]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>{isLoading ? 'Updating...' : 'Refresh Sheet Data'}</span>
        </button>
      </div>

      {/* Stats Summary Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        
        {/* Total Sales Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Sales</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
            {formatCurrency(stats.totalSales, settings.currencySymbol)}
          </div>
          <p className="text-[11px] text-slate-500">
            Across {stats.totalInvoices} total generated invoices
          </p>
        </div>

        {/* Today's Sales Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Today's Sales</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-indigo-600">
            {formatCurrency(stats.todaySales, settings.currencySymbol)}
          </div>
          <p className="text-[11px] text-slate-500">
            {stats.todayInvoices} bills created today
          </p>
        </div>

        {/* This Month's Sales Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">This Month</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
            {formatCurrency(stats.thisMonthSales, settings.currencySymbol)}
          </div>
          <p className="text-[11px] text-slate-500">
            Current calendar month revenue
          </p>
        </div>

        {/* Payment Methods Breakdown Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Payment Breakdown</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-1 text-xs">
            <div className="flex justify-between bg-slate-50 p-1.5 rounded-md">
              <span className="text-slate-500">💵 Cash</span>
              <span className="font-mono font-bold">{formatCurrency(stats.paymentBreakdown.Cash, settings.currencySymbol)}</span>
            </div>
            <div className="flex justify-between bg-slate-50 p-1.5 rounded-md">
              <span className="text-slate-500">📱 UPI</span>
              <span className="font-mono font-bold">{formatCurrency(stats.paymentBreakdown.UPI, settings.currencySymbol)}</span>
            </div>
            <div className="flex justify-between bg-slate-50 p-1.5 rounded-md">
              <span className="text-slate-500">💳 Card</span>
              <span className="font-mono font-bold">{formatCurrency(stats.paymentBreakdown.Card, settings.currencySymbol)}</span>
            </div>
            <div className="flex justify-between bg-slate-50 p-1.5 rounded-md">
              <span className="text-slate-500">🏦 Other</span>
              <span className="font-mono font-bold">{formatCurrency(stats.paymentBreakdown.Other, settings.currencySymbol)}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Daily Sales Chart */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Daily Sales Trend</h3>
            <p className="text-xs text-slate-500">Sales performance over the last 14 days</p>
          </div>
        </div>

        <div className="h-52 sm:h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.dailySales} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="displayDate" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-lg font-sans">
                        <p className="font-bold text-slate-300">{data.displayDate}</p>
                        <p className="font-mono font-bold text-emerald-400 mt-0.5">
                          Sales: {formatCurrency(data.sales, settings.currencySymbol)}
                        </p>
                        <p className="text-[10px] text-slate-400">{data.count} Invoices</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="sales" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Billed History Table & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
        
        {/* Search & Filter Header Toolbar */}
        <div className="p-3.5 sm:p-5 bg-slate-50/80 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-full md:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="history-search-input"
              type="text"
              placeholder="Search customer name, mobile, or invoice #..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[38px]"
            />
          </div>

          {/* Filter Group */}
          <div className="flex flex-wrap items-center gap-2 justify-between md:justify-end">
            
            {/* Date Filter Tabs */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs font-medium overflow-x-auto max-w-full">
              {(['ALL', 'TODAY', 'WEEK', 'MONTH'] as const).map(df => (
                <button
                  key={df}
                  onClick={() => setDateFilter(df)}
                  className={`px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap min-h-[30px] ${
                    dateFilter === df ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {df === 'ALL' ? 'All' : df === 'TODAY' ? 'Today' : df === 'WEEK' ? '7 Days' : 'This Month'}
                </button>
              ))}
            </div>

            {/* Payment Method Selector */}
            <select
              id="history-payment-filter"
              value={paymentFilter}
              onChange={e => setPaymentFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[38px]"
            >
              <option value="ALL">All Payments</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Other">Other</option>
            </select>

          </div>
        </div>

        {/* Invoices List Table */}
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3.5">Invoice #</th>
                <th
                  onClick={() => toggleSort('timestamp')}
                  className="py-3 px-3.5 cursor-pointer hover:text-slate-900 select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Date & Time</span>
                    {sortField === 'timestamp' && (
                      sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3.5">Customer</th>
                <th className="py-3 px-3.5">Mobile</th>
                <th className="py-3 px-3.5">Items</th>
                <th
                  onClick={() => toggleSort('totalAmount')}
                  className="py-3 px-3.5 text-right cursor-pointer hover:text-slate-900 select-none"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Amount</span>
                    {sortField === 'totalAmount' && (
                      sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3.5 text-center">Payment</th>
                <th className="py-3 px-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-slate-600">No invoices match your search</p>
                    <p className="text-[11px] text-slate-400">Try adjusting your filters or create a new invoice.</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => onSelectInvoice(inv)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-all"
                  >
                    <td className="py-3 px-3.5 font-mono font-bold text-slate-900">
                      {inv.invoiceNo}
                    </td>
                    <td className="py-3 px-3.5 text-slate-600 font-medium whitespace-nowrap">
                      {inv.date} <span className="text-slate-400 text-[11px] ml-1">{inv.time}</span>
                    </td>
                    <td className="py-3 px-3.5 font-bold text-slate-900">
                      {inv.customerName}
                    </td>
                    <td className="py-3 px-3.5 text-slate-600 font-mono">
                      {inv.customerMobile}
                    </td>
                    <td className="py-3 px-3.5 text-slate-500 max-w-xs truncate">
                      {inv.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(inv.totalAmount, settings.currencySymbol)}
                    </td>
                    <td className="py-3 px-3.5 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-center" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectInvoice(inv)}
                        title="View / Download PDF"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-all active:scale-95"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View PDF</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Showing {filteredInvoices.length} of {invoices.length} total invoices</span>
          <span className="font-mono font-bold text-slate-700">
            Filtered Sales Total: {formatCurrency(filteredInvoices.reduce((sum, i) => sum + i.totalAmount, 0), settings.currencySymbol)}
          </span>
        </div>

      </div>
    </div>
  );
};
