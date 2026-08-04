import React, { useState } from 'react';
import { Download, Printer, X, Check, Store, Phone, MapPin, Calendar, Clock, CreditCard, ShieldCheck } from 'lucide-react';
import { Invoice, StoreSettings } from '../../types';
import { downloadInvoicePDF, printInvoiceDirectly } from '../../utils/pdfGenerator';
import { formatCurrency } from '../../utils/storage';

interface InvoicePDFModalProps {
  invoice: Invoice | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const InvoicePDFModal: React.FC<InvoicePDFModalProps> = ({
  invoice,
  settings,
  onClose,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!invoice) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadSuccess(false);
    const success = await downloadInvoicePDF(invoice, settings, 'printable-invoice-content');
    setIsDownloading(false);
    if (success) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    }
  };

  const handlePrint = () => {
    printInvoiceDirectly('printable-invoice-content');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[95vh] flex flex-col">
        
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-900 text-white border-b border-slate-800 gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
              Tax Invoice
            </span>
            <span className="text-xs sm:text-sm font-medium text-slate-300 font-mono truncate">
              {invoice.invoiceNo}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
            <button
              id="pdf-download-btn"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-50 shadow-xs active:scale-95 min-h-[36px]"
            >
              {isDownloading ? (
                <span>Generating...</span>
              ) : downloadSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Download</span> PDF
                </>
              )}
            </button>

            <button
              id="pdf-print-btn"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all shadow-xs active:scale-95 min-h-[36px]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              id="pdf-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Content Area */}
        <div className="p-4 sm:p-8 md:p-10 bg-white overflow-y-auto flex-1" id="printable-invoice-content">
          <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
            
            {/* Header: Store details */}
            <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-5 sm:pb-6 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold shrink-0">
                    <Store className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    {settings.storeName}
                  </h2>
                </div>
                {settings.tagline && (
                  <p className="text-xs text-slate-500 mt-1">{settings.tagline}</p>
                )}
                <div className="mt-3 text-xs text-slate-600 space-y-1">
                  {settings.address && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{settings.address}</span>
                    </p>
                  )}
                  {settings.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Phone: {settings.phone}</span>
                    </p>
                  )}
                  {settings.taxId && (
                    <p className="flex items-center gap-1.5 text-slate-500 font-mono">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{settings.taxId}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="sm:text-right bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200/80 w-full sm:w-auto">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  INVOICE
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1 font-mono">
                  {invoice.invoiceNo}
                </h3>
                <div className="text-xs text-slate-600 mt-2 space-y-0.5 font-medium">
                  <p className="flex items-center sm:justify-end gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span>Date: {invoice.date}</span>
                  </p>
                  <p className="flex items-center sm:justify-end gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>Time: {invoice.time}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Billed To Customer Details */}
            <div className="bg-slate-50/80 p-3.5 sm:p-4 rounded-xl border border-slate-200/70 flex flex-col sm:flex-row justify-between gap-3 sm:gap-4">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Billed To Customer
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                  {invoice.customerName || 'Valued Customer'}
                </p>
                <p className="text-xs text-slate-600 font-mono mt-0.5">
                  Mobile: {invoice.customerMobile || 'N/A'}
                </p>
              </div>

              <div className="sm:text-right">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Payment Method
                </span>
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                    <CreditCard className="w-3 h-3 text-emerald-600" />
                    <span>{invoice.paymentMethod}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[320px]">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-100/80 text-slate-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-2.5 rounded-l-lg">#</th>
                    <th className="py-2.5 px-2.5">Item Description</th>
                    <th className="py-2.5 px-2.5 text-center">Qty</th>
                    <th className="py-2.5 px-2.5 text-right">Price</th>
                    <th className="py-2.5 px-2.5 text-right rounded-r-lg">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-800">
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id || idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-2.5 font-medium text-slate-400 text-center w-8">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-2.5 font-semibold text-slate-900">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-mono font-medium">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono">
                        {formatCurrency(item.price, settings.currencySymbol)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(item.total, settings.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Calculations Summary */}
            <div className="flex flex-col sm:flex-row justify-between items-start pt-4 border-t border-slate-200 gap-4 sm:gap-6">
              <div className="text-xs text-slate-500 space-y-1 max-w-xs">
                <p className="font-semibold text-slate-700">Terms & Conditions:</p>
                <p>Goods once sold are subject to store return policies.</p>
                <p>Computer generated invoice. No signature required.</p>
              </div>

              <div className="w-full sm:w-64 space-y-2 bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200/80">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium">
                    {formatCurrency(invoice.subtotal, settings.currencySymbol)}
                  </span>
                </div>

                {invoice.discount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-600 font-medium">
                    <span>Discount</span>
                    <span className="font-mono">
                      -{formatCurrency(invoice.discount, settings.currencySymbol)}
                    </span>
                  </div>
                )}

                <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-sm sm:text-base font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                    {formatCurrency(invoice.totalAmount, settings.currencySymbol)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center pt-6 sm:pt-8 border-t border-slate-200/80">
              <p className="text-xs font-semibold text-slate-700">
                {settings.footerNote || 'Thank you for your purchase!'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Powered by QuickStore Billing
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
