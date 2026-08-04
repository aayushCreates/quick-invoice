import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CreateInvoice } from './components/CreateInvoice';
import { HistoryStats } from './components/HistoryStats';
import { InvoicePDFModal } from './components/InvoicePDFModal';
import { SettingsModal } from './components/SettingsModal';
import { Invoice, StoreSettings } from './types';
import { fetchInvoices, getStoredSettings } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [settings, setSettings] = useState<StoreSettings>(getStoredSettings());
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load invoices on app initialization
  const loadInvoices = async () => {
    setIsLoading(true);
    const data = await fetchInvoices();
    setInvoices(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const handleInvoiceCreated = (newInvoice: Invoice) => {
    setInvoices(prev => [newInvoice, ...prev]);
    setSelectedInvoice(newInvoice);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans selection:bg-emerald-500 selection:text-white flex flex-col antialiased">
      
      {/* Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onQuickRefresh={loadInvoices}
        isSyncing={isLoading}
      />

      {/* Main Content Body */}
      <main className="flex-1 pb-16">
        {activeTab === 'create' ? (
          <CreateInvoice
            settings={settings}
            onInvoiceCreated={handleInvoiceCreated}
          />
        ) : (
          <HistoryStats
            invoices={invoices}
            settings={settings}
            onRefresh={loadInvoices}
            onSelectInvoice={(inv) => setSelectedInvoice(inv)}
            isLoading={isLoading}
          />
        )}
      </main>

      {/* Printable Invoice PDF Modal */}
      {selectedInvoice && (
        <InvoicePDFModal
          invoice={selectedInvoice}
          settings={settings}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* Settings & Google Sheets Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={setSettings}
          invoices={invoices}
          onClose={() => setIsSettingsOpen(false)}
          onRefreshData={loadInvoices}
        />
      )}

      {/* Footer Branding Bar */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© {new Date().getFullYear()} {settings.storeName} — Simple Billing Webapp</p>
          <div className="flex items-center gap-4 text-slate-400">
            <button
              onClick={() => setActiveTab('create')}
              className="hover:text-slate-900 transition-colors"
            >
              New Bill
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('history')}
              className="hover:text-slate-900 transition-colors"
            >
              Sales History
            </button>
            <span>•</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Google Sheet Config
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
