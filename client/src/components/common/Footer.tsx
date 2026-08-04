import React from 'react';
import { StoreSettings } from '../../types';

interface FooterProps {
  settings: StoreSettings;
  onNavigateToCreate: () => void;
  onNavigateToHistory: () => void;
  onOpenSettings: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigateToCreate,
  onNavigateToHistory,
  onOpenSettings,
}) => {
  return (
    <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p>© {new Date().getFullYear()} {settings.storeName || 'QuickStore'} — Simple Billing Webapp</p>
        <div className="flex items-center gap-4 text-slate-400">
          <button
            onClick={onNavigateToCreate}
            className="hover:text-slate-900 transition-colors"
          >
            New Bill
          </button>
          <span>•</span>
          <button
            onClick={onNavigateToHistory}
            className="hover:text-slate-900 transition-colors"
          >
            Sales History
          </button>
          <span>•</span>
          <button
            onClick={onOpenSettings}
            className="hover:text-slate-900 transition-colors"
          >
            Google Sheet Config
          </button>
        </div>
      </div>
    </footer>
  );
};
