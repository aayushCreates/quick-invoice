import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, FileText, Sparkles, AlertCircle, ShoppingBag, CreditCard, Tag, ArrowRight } from 'lucide-react';
import { Invoice, InvoiceItem, PaymentMethod, StoreSettings } from '../types';
import { createInvoiceAPI, formatCurrency } from '../utils/storage';

interface CreateInvoiceProps {
  settings: StoreSettings;
  onInvoiceCreated: (newInvoice: Invoice) => void;
}

const COMMON_ITEMS = [
  { name: 'Basmati Rice 5kg', price: 550 },
  { name: 'Wheat Flour 10kg', price: 420 },
  { name: 'Organic Sugar 1kg', price: 48 },
  { name: 'Sunflower Oil 1L', price: 165 },
  { name: 'Toor Dal 1kg', price: 150 },
  { name: 'Tea Leaves 500g', price: 280 },
  { name: 'A2 Cow Milk 1L', price: 75 },
];

export const CreateInvoice: React.FC<CreateInvoiceProps> = ({
  settings,
  onInvoiceCreated,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 'item_1', name: '', quantity: 1, price: 0, total: 0 },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Ref to track last added item input for auto focus
  const itemInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Update line item total when qty or price changes
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const updated = [...items];
    const current = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'price') {
      const q = Math.max(0, Number(current.quantity) || 0);
      const p = Math.max(0, Number(current.price) || 0);
      current.quantity = q;
      current.price = p;
      current.total = q * p;
    }

    updated[index] = current;
    setItems(updated);
  };

  const addItemRow = (name: string = '', price: number = 0) => {
    const newId = `item_${Date.now()}_${Math.floor(Math.random() * 100)}`;
    setItems(prev => [
      ...prev,
      { id: newId, name, quantity: 1, price, total: price },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) {
      setItems([{ id: 'item_1', name: '', quantity: 1, price: 0, total: 0 }]);
      return;
    }
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const addQuickItem = (item: { name: string; price: number }) => {
    // Check if empty last row exists
    const last = items[items.length - 1];
    if (items.length === 1 && !last.name && last.price === 0) {
      updateItem(0, 'name', item.name);
      updateItem(0, 'price', item.price);
      updateItem(0, 'total', item.price);
    } else {
      addItemRow(item.name, item.price);
    }
  };

  // Keyboard Navigation: Enter key adds item or moves focus
  const handleKeyDown = (e: React.KeyboardEvent, index: number, field: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (field === 'price' || field === 'quantity') {
        if (index === items.length - 1) {
          addItemRow();
          setTimeout(() => {
            const nextInput = itemInputRefs.current[index + 1];
            if (nextInput) nextInput.focus();
          }, 50);
        }
      }
    }
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
  
  let calculatedDiscount = 0;
  if (discountType === 'percent') {
    calculatedDiscount = (subtotal * Math.min(100, Math.max(0, discountValue))) / 100;
  } else {
    calculatedDiscount = Math.min(subtotal, Math.max(0, discountValue));
  }

  const grandTotal = Math.max(0, subtotal - calculatedDiscount);

  // Form Validation
  const isValid =
    customerName.trim().length > 0 &&
    items.some(it => it.name.trim().length > 0 && it.quantity > 0 && it.price >= 0) &&
    grandTotal >= 0;

  const handleSubmitInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setToastMessage({ type: 'info', text: 'Generating invoice & saving...' });

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Clean valid items
    const validItems = items
      .filter(it => it.name.trim().length > 0)
      .map(it => ({
        ...it,
        quantity: Math.max(1, Number(it.quantity) || 1),
        price: Math.max(0, Number(it.price) || 0),
        total: (Math.max(1, Number(it.quantity) || 1)) * (Math.max(0, Number(it.price) || 0)),
      }));

    const result = await createInvoiceAPI({
      date: dateStr,
      time: timeStr,
      timestamp: now.getTime(),
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim() || 'N/A',
      items: validItems,
      subtotal,
      discount: calculatedDiscount,
      discountType,
      totalAmount: grandTotal,
      paymentMethod,
    });

    setIsSubmitting(false);

    if (result.sheetSuccess) {
      setToastMessage({ type: 'success', text: `Invoice ${result.invoice.invoiceNo} saved & synced to Google Sheet ✅` });
    } else {
      setToastMessage({ type: 'success', text: `Invoice ${result.invoice.invoiceNo} saved locally ✅` });
    }

    // Callback to open PDF modal
    onInvoiceCreated(result.invoice);

    // Reset Form for next customer
    setCustomerName('');
    setCustomerMobile('');
    setDiscountValue(0);
    setPaymentMethod('Cash');
    setItems([{ id: 'item_1', name: '', quantity: 1, price: 0, total: 0 }]);

    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className={`fixed top-16 sm:top-20 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs sm:text-sm font-semibold animate-slide-in ${
          toastMessage.type === 'success' ? 'bg-emerald-950 text-white border-emerald-700' : 'bg-slate-900 text-white border-slate-700'
        }`}>
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmitInvoice} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Form & Item Rows */}
        <div className="lg:col-span-8 space-y-5 sm:space-y-6">
          
          {/* Section 1: Customer Details */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs sm:text-sm">
                  1
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">Customer Details</h3>
              </div>
              <span className="text-[11px] text-slate-400">* Required for billing</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="customer-name-input"
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number (Optional)
                </label>
                <input
                  id="customer-mobile-input"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={customerMobile}
                  onChange={e => setCustomerMobile(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono"
                />
              </div>
            </div>
          </div>

          {/* Quick Item Presets Bar */}
          <div className="bg-slate-50/90 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Quick Add Common Items
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              {COMMON_ITEMS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => addQuickItem(preset)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 rounded-lg text-xs font-medium transition-all shadow-2xs active:scale-95 min-h-[32px]"
                >
                  <span>{preset.name}</span>
                  <span className="text-slate-400 font-mono">({settings.currencySymbol}{preset.price})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Purchased Items Table */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs sm:text-sm">
                  2
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">Purchased Items</h3>
              </div>
              <span className="text-[11px] text-slate-400 hidden sm:inline">Press Enter in price field to add next item</span>
            </div>

            {/* Line Items List */}
            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-3 items-stretch sm:items-center bg-slate-50/80 p-3 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-all"
                >
                  {/* Item Name Input */}
                  <div className="sm:col-span-5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase sm:hidden mb-1">
                      Item #{index + 1} Description
                    </label>
                    <input
                      ref={el => (itemInputRefs.current[index] = el)}
                      type="text"
                      placeholder={`Item description #${index + 1}`}
                      value={item.name}
                      onChange={e => updateItem(index, 'name', e.target.value)}
                      onKeyDown={e => handleKeyDown(e, index, 'name')}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[38px]"
                    />
                  </div>

                  {/* Quantity, Price, Total, and Delete Row on Mobile */}
                  <div className="grid grid-cols-12 gap-2 items-center sm:contents">
                    {/* Quantity Input */}
                    <div className="col-span-3 sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase sm:hidden mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity || ''}
                        onChange={e => updateItem(index, 'quantity', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 'quantity')}
                        className="w-full px-2 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono font-semibold text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[38px]"
                      />
                    </div>

                    {/* Price Input */}
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase sm:hidden mb-1">
                        Price ({settings.currencySymbol})
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Price"
                        value={item.price || ''}
                        onChange={e => updateItem(index, 'price', e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 'price')}
                        className="w-full px-2 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono font-semibold text-slate-900 text-right focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[38px]"
                      />
                    </div>

                    {/* Line Total */}
                    <div className="col-span-3 sm:col-span-2 text-right">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase sm:hidden mb-1">
                        Total
                      </label>
                      <span className="inline-block text-xs sm:text-sm font-bold font-mono text-slate-900 py-2">
                        {formatCurrency(item.total, settings.currencySymbol)}
                      </span>
                    </div>

                    {/* Delete Row Button */}
                    <div className="col-span-2 sm:col-span-1 text-center sm:text-right">
                      <button
                        type="button"
                        onClick={() => removeItemRow(index)}
                        title="Remove item"
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all min-h-[38px] min-w-[38px] inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* + Add Item Button */}
            <button
              id="add-item-row-btn"
              type="button"
              onClick={() => addItemRow()}
              className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-emerald-500/60 bg-slate-50/50 hover:bg-emerald-50/30 text-slate-700 hover:text-emerald-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 min-h-[42px]"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>+ Add Another Item Row</span>
            </button>
          </div>

          {/* Section 3: Payment & Discount Options */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs sm:text-sm">
                3
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">Payment & Discount</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Method
                </label>
                <select
                  id="payment-method-select"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[42px]"
                >
                  <option value="Cash">💵 Cash</option>
                  <option value="UPI">📱 UPI / QR Code</option>
                  <option value="Card">💳 Credit / Debit Card</option>
                  <option value="Other">🏦 Other / Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Discount (Optional)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      id="discount-input"
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0"
                      value={discountValue || ''}
                      onChange={e => setDiscountValue(Number(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[42px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setDiscountType(discountType === 'fixed' ? 'percent' : 'fixed')}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-all min-h-[42px]"
                  >
                    {discountType === 'fixed' ? settings.currencySymbol : '%'}
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Live Bill Summary Card */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
          <div className="bg-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-800 space-y-5 sm:space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold tracking-tight">Live Bill Summary</h3>
              </div>
              <span className="text-[11px] font-bold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {items.filter(i => i.name).length} Items
              </span>
            </div>

            {/* Breakdown List */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono text-white font-medium">
                  {formatCurrency(subtotal, settings.currencySymbol)}
                </span>
              </div>

              {calculatedDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Discount ({discountType === 'percent' ? `${discountValue}%` : 'Flat'})</span>
                  </span>
                  <span className="font-mono">
                    -{formatCurrency(calculatedDiscount, settings.currencySymbol)}
                  </span>
                </div>
              )}

              <div className="border-t border-slate-800 pt-4 flex justify-between items-baseline">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                    Grand Total
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    Inclusive of all items
                  </span>
                </div>
                <span className="text-xl sm:text-3xl font-black font-mono text-emerald-400 tracking-tight">
                  {formatCurrency(grandTotal, settings.currencySymbol)}
                </span>
              </div>
            </div>

            {/* Validation Info Box */}
            {!customerName.trim() && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Enter customer name to generate invoice</span>
              </div>
            )}

            {/* Large Generate Invoice CTA */}
            <button
              id="generate-invoice-btn"
              type="submit"
              disabled={!isValid || isSubmitting}
              className={`w-full py-3.5 sm:py-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 min-h-[48px] ${
                isValid && !isSubmitting
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20 cursor-pointer active:scale-[0.99]'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              {isSubmitting ? (
                <span>Creating Invoice...</span>
              ) : (
                <>
                  <FileText className="w-5 h-5 shrink-0" />
                  <span>GENERATE INVOICE & PRINT</span>
                  <ArrowRight className="w-4 h-4 ml-1 shrink-0" />
                </>
              )}
            </button>

            <div className="text-center text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
              ⚡ Automatically logs row to Google Sheet & opens PDF preview
            </div>

          </div>
        </div>

      </form>
    </div>
  );
};
