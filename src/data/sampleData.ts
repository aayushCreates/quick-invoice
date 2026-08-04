import { Invoice, StoreSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "QuickStore Mart & Provisions",
  tagline: "Your Daily Quality Supermarket",
  phone: "+91 98765 43210",
  address: "123 Commercial Market Road, Station Circle, City - 400001",
  taxId: "GSTIN: 27AABCU9603R1ZN",
  currencySymbol: "₹",
  footerNote: "Thank you for shopping with us! Please visit again.",
};

const getRecentDateStr = (daysAgo: number): { date: string; time: string; timestamp: number } => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const dateStr = d.toISOString().split('T')[0];
  const hours = Math.floor(Math.random() * 10) + 9;
  const mins = Math.floor(Math.random() * 50) + 10;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const timeStr = `${displayHours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')} ${ampm}`;
  return { date: dateStr, time: timeStr, timestamp: d.getTime() };
};

const todayInfo = getRecentDateStr(0);
const yesterdayInfo = getRecentDateStr(1);
const d2AgoInfo = getRecentDateStr(2);
const d3AgoInfo = getRecentDateStr(3);
const d4AgoInfo = getRecentDateStr(4);
const d5AgoInfo = getRecentDateStr(5);

export const SAMPLE_INVOICES: Invoice[] = [
  {
    id: 'inv_101',
    invoiceNo: 'INV-001',
    date: todayInfo.date,
    time: todayInfo.time,
    timestamp: todayInfo.timestamp,
    customerName: 'Aarav Sharma',
    customerMobile: '9820011223',
    items: [
      { id: '1', name: 'Basmati Rice 5kg', quantity: 2, price: 550, total: 1100 },
      { id: '2', name: 'Organic Sugar 1kg', quantity: 3, price: 48, total: 144 },
      { id: '3', name: 'Sunflower Cooking Oil 1L', quantity: 2, price: 165, total: 330 },
    ],
    subtotal: 1574,
    discount: 74,
    discountType: 'fixed',
    totalAmount: 1500,
    paymentMethod: 'UPI',
    syncedToSheet: false,
  },
  {
    id: 'inv_102',
    invoiceNo: 'INV-002',
    date: todayInfo.date,
    time: '11:45 AM',
    timestamp: todayInfo.timestamp - 3600000,
    customerName: 'Priya Patel',
    customerMobile: '9892233445',
    items: [
      { id: '1', name: 'Wheat Flour 10kg', quantity: 1, price: 420, total: 420 },
      { id: '2', name: 'Toor Dal 1kg', quantity: 2, price: 150, total: 300 },
      { id: '3', name: 'Tea Leaves 500g', quantity: 1, price: 280, total: 280 },
    ],
    subtotal: 1000,
    discount: 50,
    discountType: 'fixed',
    totalAmount: 950,
    paymentMethod: 'Cash',
    syncedToSheet: false,
  },
  {
    id: 'inv_103',
    invoiceNo: 'INV-003',
    date: yesterdayInfo.date,
    time: yesterdayInfo.time,
    timestamp: yesterdayInfo.timestamp,
    customerName: 'Rajesh Kumar',
    customerMobile: '9711223344',
    items: [
      { id: '1', name: 'Almonds 250g', quantity: 2, price: 240, total: 480 },
      { id: '2', name: 'Cashews 250g', quantity: 1, price: 260, total: 260 },
      { id: '3', name: 'Honey 500g', quantity: 1, price: 210, total: 210 },
    ],
    subtotal: 950,
    discount: 0,
    discountType: 'fixed',
    totalAmount: 950,
    paymentMethod: 'Card',
    syncedToSheet: false,
  },
  {
    id: 'inv_104',
    invoiceNo: 'INV-004',
    date: d2AgoInfo.date,
    time: d2AgoInfo.time,
    timestamp: d2AgoInfo.timestamp,
    customerName: 'Sneha Verma',
    customerMobile: '9833445566',
    items: [
      { id: '1', name: 'Dishwash Gel 500ml', quantity: 2, price: 115, total: 230 },
      { id: '2', name: 'Laundry Detergent 2kg', quantity: 1, price: 340, total: 340 },
    ],
    subtotal: 570,
    discount: 20,
    discountType: 'fixed',
    totalAmount: 550,
    paymentMethod: 'UPI',
    syncedToSheet: false,
  },
  {
    id: 'inv_105',
    invoiceNo: 'INV-005',
    date: d3AgoInfo.date,
    time: d3AgoInfo.time,
    timestamp: d3AgoInfo.timestamp,
    customerName: 'Vikram Singh',
    customerMobile: '9988776655',
    items: [
      { id: '1', name: 'Dark Chocolate Bar', quantity: 5, price: 90, total: 450 },
      { id: '2', name: 'Biscuits Pack', quantity: 4, price: 35, total: 140 },
    ],
    subtotal: 590,
    discount: 0,
    discountType: 'fixed',
    totalAmount: 590,
    paymentMethod: 'Cash',
    syncedToSheet: false,
  },
  {
    id: 'inv_106',
    invoiceNo: 'INV-006',
    date: d4AgoInfo.date,
    time: d4AgoInfo.time,
    timestamp: d4AgoInfo.timestamp,
    customerName: 'Ananya Mehta',
    customerMobile: '9123456789',
    items: [
      { id: '1', name: 'Basmati Rice 5kg', quantity: 4, price: 550, total: 2200 },
      { id: '2', name: 'Olive Oil 1L', quantity: 2, price: 850, total: 1700 },
    ],
    subtotal: 3900,
    discount: 100,
    discountType: 'fixed',
    totalAmount: 3800,
    paymentMethod: 'UPI',
    syncedToSheet: false,
  },
  {
    id: 'inv_107',
    invoiceNo: 'INV-007',
    date: d5AgoInfo.date,
    time: d5AgoInfo.time,
    timestamp: d5AgoInfo.timestamp,
    customerName: 'Rohan Gupta',
    customerMobile: '9876501234',
    items: [
      { id: '1', name: 'A2 Cow Milk 1L', quantity: 3, price: 75, total: 225 },
      { id: '2', name: 'Brown Bread', quantity: 2, price: 45, total: 90 },
      { id: '3', name: 'Butter 500g', quantity: 1, price: 275, total: 275 },
    ],
    subtotal: 590,
    discount: 0,
    discountType: 'fixed',
    totalAmount: 590,
    paymentMethod: 'Cash',
    syncedToSheet: false,
  },
];
