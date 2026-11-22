import React from 'react';
import { Currency } from '../types';
import { Menu } from 'lucide-react';

interface TopbarProps {
  breadcrumb: string;
  currency: Currency;
  onToggleCurrency: (c: Currency) => void;
  onOpenSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  breadcrumb,
  currency,
  onToggleCurrency,
  onOpenSidebar
}) => {
  return (
    <header className="h-14 border-b border-slate-200/90 bg-white/80 backdrop-blur-sm px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {/* Botón hamburguesa para móvil y tablet */}
        <button
          onClick={onOpenSidebar}
          className="md:hidden text-slate-700 hover:text-slate-950 p-1.5 -ml-1 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 truncate">
          <span className="truncate">{breadcrumb}</span>
        </div>
      </div>

      {/* Currency Switcher pill */}
      <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 shrink-0">
        <button
          onClick={() => onToggleCurrency('USD')}
          className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
            currency === 'USD'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          USD
        </button>
        <button
          onClick={() => onToggleCurrency('VES')}
          className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
            currency === 'VES'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          VES
        </button>
      </div>
    </header>
  );
};
