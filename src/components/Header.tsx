import React from 'react';
import { FileText, BarChart3, Settings, Store, RefreshCw, CheckCircle2 } from 'lucide-react';
import { StoreSettings } from '../types';

interface HeaderProps {
  activeTab: 'create' | 'history';
  setActiveTab: (tab: 'create' | 'history') => void;
  settings: StoreSettings;
  onOpenSettings: () => void;
  onQuickRefresh?: () => void;
  isSyncing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  settings,
  onOpenSettings,
  onQuickRefresh,
  isSyncing = false,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between min-h-[3.5rem] py-2 sm:h-16 gap-2">
          {/* Brand & Store Name */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-xs shrink-0">
              <Store className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-slate-900 tracking-tight leading-tight truncate">
                {settings.storeName || 'QuickStore'}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 hidden sm:block truncate">
                {settings.tagline || 'Store Billing & Sales Dashboard'}
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 order-3 sm:order-2 w-full sm:w-auto justify-center">
            <button
              id="nav-new-invoice-btn"
              onClick={() => setActiveTab('create')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all min-h-[36px] ${
                activeTab === 'create'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Create Invoice</span>
            </button>

            <button
              id="nav-history-btn"
              onClick={() => setActiveTab('history')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all min-h-[36px] ${
                activeTab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>History & Stats</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 order-2 sm:order-3">
            {onQuickRefresh && (
              <button
                id="header-refresh-btn"
                onClick={onQuickRefresh}
                disabled={isSyncing}
                title="Refresh sales data"
                className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200/80 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              </button>
            )}

            <button
              id="header-settings-btn"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[36px] text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-all"
            >
              <Settings className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="hidden xs:inline">Settings & Sheet</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
