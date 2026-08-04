export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Other';

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  date: string; // ISO YYYY-MM-DD
  time: string; // HH:MM AM/PM
  timestamp: number; // Unix Epoch ms
  customerName: string;
  customerMobile: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  discountType: 'fixed' | 'percent';
  totalAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  syncedToSheet?: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  address: string;
  taxId?: string;
  currencySymbol: string;
  footerNote: string;
  spreadsheetId?: string;
  serviceAccountEmail?: string;
}

export interface StatsSummary {
  totalSales: number;
  totalInvoices: number;
  todaySales: number;
  todayInvoices: number;
  thisMonthSales: number;
  paymentBreakdown: Record<PaymentMethod, number>;
  dailySales: Array<{ date: string; displayDate: string; sales: number; count: number }>;
}
