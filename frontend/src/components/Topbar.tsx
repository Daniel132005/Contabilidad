import React from 'react';
import { Currency } from '../types';

interface TopbarProps {
  breadcrumb: string;
  currency: Currency;
  onToggleCurrency: (c: Currency) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ breadcrumb, currency, onToggleCurrency }) => {
  return (
    <header className="h-14 border-b border-slate-200/80 bg-white/70 backdrop-blur-sm px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="text-xs font-medium text-slate-400 flex items-center gap-2">
        <span>{breadcrumb}</span>
      </div>

      {/* Currency Switcher pill */}
      <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/60">
        <button
          onClick={() => onToggleCurrency('USD')}
          className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
            currency === 'USD'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          USD
        </button>
        <button
          onClick={() => onToggleCurrency('VES')}
          className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
            currency === 'VES'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          VES
        </button>
      </div>
    </header>
  );
};
