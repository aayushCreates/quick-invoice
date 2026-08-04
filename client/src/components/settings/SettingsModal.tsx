import React, { useState } from 'react';
import { X, Save, FileSpreadsheet, CheckCircle, AlertCircle, RefreshCw, ShieldCheck, Download } from 'lucide-react';
import { StoreSettings, Invoice } from '../../types';
import { saveStoredSettings } from '../../utils/storage';
import { getApiUrl } from '../../utils/api';

interface SettingsModalProps {
  settings: StoreSettings;
  onUpdateSettings: (newSettings: StoreSettings) => void;
  invoices: Invoice[];
  onClose: () => void;
  onRefreshData?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  invoices,
  onClose,
  onRefreshData,
}) => {
  const [formData, setFormData] = useState<StoreSettings>({ ...settings });
  const [isSaved, setIsSaved] = useState(false);
  
  const [isTestingSheet, setIsTestingSheet] = useState(false);
  const [sheetTestResult, setSheetTestResult] = useState<{ success?: boolean; message?: string } | null>(null);

  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncAllResult, setSyncAllResult] = useState<{ total?: number; syncedCount?: number; errors?: string[] } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSettings(formData);
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  const handleTestConnection = async () => {
    setIsTestingSheet(true);
    setSheetTestResult(null);

    try {
      const res = await fetch(getApiUrl('/api/sheets/test'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spreadsheetId: formData.spreadsheetId }),
      });
      const data = await res.json();
      if (data.success) {
        setSheetTestResult({ success: true, message: 'Successfully connected & wrote test row to Google Sheet! ✅' });
      } else {
        setSheetTestResult({ success: false, message: data.reason || 'Connection failed. Check permissions.' });
      }
    } catch (e: any) {
      setSheetTestResult({ success: false, message: e?.message || 'Server error testing Google Sheet connection' });
    } finally {
      setIsTestingSheet(false);
    }
  };

  const handleSyncAllInvoices = async () => {
    setIsSyncingAll(true);
    setSyncAllResult(null);

    try {
      const res = await fetch(getApiUrl('/api/sheets/sync-all'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spreadsheetId: formData.spreadsheetId }),
      });
      const data = await res.json();
      setSyncAllResult(data);
      if (onRefreshData) onRefreshData();
    } catch (e: any) {
      setSyncAllResult({ total: invoices.length, syncedCount: 0, errors: [e?.message || 'Sync failed'] });
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(invoices, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `quickstore_invoices_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold truncate">Store Settings & Google Sheet Setup</h2>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ml-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto flex-1">
          
          {/* Section 1: Store Branding */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
              1. Store Details on Invoice
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={formData.storeName}
                  onChange={e => setFormData({ ...formData, storeName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline / Subtitle</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Store Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tax ID / GSTIN</label>
                <input
                  type="text"
                  placeholder="GSTIN: 27AABCU9603R1ZN"
                  value={formData.taxId || ''}
                  onChange={e => setFormData({ ...formData, taxId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Store Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Message</label>
              <input
                type="text"
                value={formData.footerNote}
                onChange={e => setFormData({ ...formData, footerNote: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
              />
            </div>
          </div>

          {/* Section 2: Google Sheets Integration */}
          <div className="space-y-4 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                2. Google Sheet Database Sync
              </h3>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Google Sheets v4 API
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-800">How Google Sheets sync works:</p>
              <ol className="list-decimal list-inside space-y-1 text-slate-600">
                <li>Create a Google Sheet and copy its Spreadsheet ID from the URL.</li>
                <li>Share the Google Sheet with Editor permission with your Google Service Account email.</li>
                <li>Every generated invoice automatically appends as a row with full item breakdown!</li>
              </ol>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Sheet Spreadsheet ID
              </label>
              <input
                type="text"
                placeholder="e.g. 1BxiMVs0XRra5nFMdACg_qynLeaM_1571234..."
                value={formData.spreadsheetId || ''}
                onChange={e => setFormData({ ...formData, spreadsheetId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[40px]"
              />
              <p className="text-[11px] text-slate-400 mt-1 break-all">
                Located in Google Sheet URL: https://docs.google.com/spreadsheets/d/<strong>SPREADSHEET_ID</strong>/edit
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTestingSheet}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 min-h-[38px] active:scale-95"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isTestingSheet ? 'Testing Connection...' : 'Test Sheet Connection'}</span>
              </button>

              <button
                type="button"
                onClick={handleSyncAllInvoices}
                disabled={isSyncingAll}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 min-h-[38px] active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncingAll ? 'animate-spin' : ''}`} />
                <span>{isSyncingAll ? 'Syncing Invoices...' : 'Sync All Local Invoices to Sheet'}</span>
              </button>
            </div>

            {sheetTestResult && (
              <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                sheetTestResult.success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {sheetTestResult.success ? <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                <span>{sheetTestResult.message}</span>
              </div>
            )}

            {syncAllResult && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-900">
                  Synced {syncAllResult.syncedCount} of {syncAllResult.total} invoices to Google Sheet!
                </p>
                {syncAllResult.errors && syncAllResult.errors.length > 0 && (
                  <p className="text-rose-600 font-mono text-[11px]">
                    Note: {syncAllResult.errors[0]}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Section 3: Data Backup */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              3. Local Backup & Export
            </h3>
            <button
              type="button"
              onClick={handleExportData}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all border border-slate-200 min-h-[38px] active:scale-95"
            >
              <Download className="w-4 h-4 text-slate-600 shrink-0" />
              <span>Export Invoices JSON Backup ({invoices.length} invoices)</span>
            </button>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all min-h-[38px]"
            >
              Cancel
            </button>

            <button
              id="save-settings-btn"
              type="submit"
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs min-h-[38px] active:scale-95"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>{isSaved ? 'Settings Saved! ✅' : 'Save Settings'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
