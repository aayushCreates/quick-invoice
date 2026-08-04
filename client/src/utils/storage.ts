import { Invoice, PaymentMethod, StatsSummary, StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS, SAMPLE_INVOICES } from '../data/sampleData';
import { getApiUrl } from './api';

const STORAGE_KEY_INVOICES = 'quickstore_invoices_v1';
const STORAGE_KEY_SETTINGS = 'quickstore_settings_v1';

export const getStoredSettings = (): StoreSettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn('Failed to parse saved settings', e);
  }
  return DEFAULT_STORE_SETTINGS;
};

export const saveStoredSettings = (settings: StoreSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
};

export const fetchInvoices = async (): Promise<Invoice[]> => {
  // First try server API route
  try {
    const res = await fetch(getApiUrl('/api/invoices'));
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(data));
        return data;
      }
    }
  } catch (e) {
    console.warn('Backend API fetch unavailable, falling back to local storage', e);
  }

  // Fallback to localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEY_INVOICES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Failed to parse local invoices', e);
  }

  // Initial seed fallback
  localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(SAMPLE_INVOICES));
  return SAMPLE_INVOICES;
};

export const createInvoiceAPI = async (invoice: Omit<Invoice, 'id' | 'invoiceNo' | 'syncedToSheet'>): Promise<{ invoice: Invoice; sheetSuccess: boolean; sheetError?: string }> => {
  const localInvoices = await fetchInvoices();
  
  // Calculate next sequential invoice number
  let maxSeq = 0;
  localInvoices.forEach(inv => {
    const num = parseInt(inv.invoiceNo.replace(/\D/g, ''), 10);
    if (!isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  });
  
  const nextSeq = maxSeq + 1;
  const invoiceNo = `INV-${nextSeq.toString().padStart(3, '0')}`;
  const id = `inv_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const newInvoice: Invoice = {
    ...invoice,
    id,
    invoiceNo,
    syncedToSheet: false,
  };

  let sheetSuccess = false;
  let sheetError: string | undefined = undefined;

  // Attempt to call Express API endpoint to save & sync
  try {
    const res = await fetch(getApiUrl('/api/invoices'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newInvoice),
    });

    if (res.ok) {
      const serverResult = await res.json();
      sheetSuccess = !!serverResult.syncedToSheet;
      if (serverResult.sheetError) {
        sheetError = serverResult.sheetError;
      }
      if (serverResult.invoice) {
        newInvoice.syncedToSheet = sheetSuccess;
      }
    }
  } catch (err: any) {
    console.warn('API route call failed during invoice creation', err);
  }

  // Always update local storage as reliable local fallback
  const updatedList = [newInvoice, ...localInvoices];
  try {
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Failed to save invoice locally', e);
  }

  return { invoice: newInvoice, sheetSuccess, sheetError };
};

export const calculateStats = (invoices: Invoice[]): StatsSummary => {
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;

  let totalSales = 0;
  let todaySales = 0;
  let todayInvoices = 0;
  let thisMonthSales = 0;

  const paymentBreakdown: Record<PaymentMethod, number> = {
    Cash: 0,
    UPI: 0,
    Card: 0,
    Other: 0,
  };

  // Group by date for last 14 days chart
  const dateSalesMap: Record<string, { sales: number; count: number }> = {};

  // Build key array for last 14 days
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().split('T')[0];
    dateSalesMap[dStr] = { sales: 0, count: 0 };
  }

  invoices.forEach(inv => {
    const amt = inv.totalAmount || 0;
    totalSales += amt;

    if (inv.date === todayStr) {
      todaySales += amt;
      todayInvoices += 1;
    }

    if (inv.date && inv.date.startsWith(currentMonthStr)) {
      thisMonthSales += amt;
    }

    if (inv.paymentMethod && paymentBreakdown[inv.paymentMethod] !== undefined) {
      paymentBreakdown[inv.paymentMethod] += amt;
    } else if (inv.paymentMethod) {
      paymentBreakdown.Other += amt;
    }

    if (inv.date && dateSalesMap[inv.date]) {
      dateSalesMap[inv.date].sales += amt;
      dateSalesMap[inv.date].count += 1;
    }
  });

  const dailySales = Object.keys(dateSalesMap).sort().map(dStr => {
    const dObj = new Date(dStr + 'T00:00:00');
    const displayDate = dObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return {
      date: dStr,
      displayDate,
      sales: dateSalesMap[dStr].sales,
      count: dateSalesMap[dStr].count,
    };
  });

  return {
    totalSales,
    totalInvoices: invoices.length,
    todaySales,
    todayInvoices,
    thisMonthSales,
    paymentBreakdown,
    dailySales,
  };
};

export const formatCurrency = (amount: number, symbol: string = '₹'): string => {
  return `${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
};
