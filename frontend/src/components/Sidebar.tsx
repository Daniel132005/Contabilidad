import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Network,
  Package,
  Building2,
  FileText
} from 'lucide-react';

export type TabType = 'dashboard' | 'diario' | 'cuentas' | 'inventario' | 'activos' | 'reportes';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const menuItems: { id: TabType; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'diario', label: 'Libro Diario', icon: BookOpen },
    { id: 'cuentas', label: 'Plan de Cuentas', icon: Network },
    { id: 'inventario', label: 'Inventario', icon: Package },
    { id: 'activos', label: 'Activos Fijos', icon: Building2 },
    { id: 'reportes', label: 'Reportes', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 min-h-screen flex flex-col justify-between select-none">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 gap-3.5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-brand font-black text-base shadow-sm ring-1 ring-slate-800">
            Σ
          </div>
          <div>
            <span className="font-brand font-extrabold text-lg tracking-[0.14em] text-slate-900 block leading-tight">
              SUMMA
            </span>
            <span className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase block leading-none mt-1">
              Simulador Contable
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Simulator badge footer */}
      <div className="p-4 m-3 bg-slate-50 border border-slate-200/60 rounded-xl text-xs text-slate-500">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Simulador Contable
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Partida doble estricta con normativa NIIF / VEN-NIF activa.
        </p>
      </div>
    </aside>
  );
};
