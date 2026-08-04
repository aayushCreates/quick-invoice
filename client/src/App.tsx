import { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { CreateInvoice } from './components/invoice/CreateInvoice';
import { HistoryStats } from './components/history/HistoryStats';
import { InvoicePDFModal } from './components/invoice/InvoicePDFModal';
import { SettingsModal } from './components/settings/SettingsModal';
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
      <Footer
        settings={settings}
        onNavigateToCreate={() => setActiveTab('create')}
        onNavigateToHistory={() => setActiveTab('history')}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

    </div>
  );
}
