import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Network,
  Package,
  Building2,
  FileText,
  X
} from 'lucide-react';

export type TabType = 'dashboard' | 'diario' | 'cuentas' | 'inventario' | 'activos' | 'reportes';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, isOpen, onClose }) => {
  const menuItems: { id: TabType; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'diario', label: 'Libro Diario', icon: BookOpen },
    { id: 'cuentas', label: 'Plan de Cuentas', icon: Network },
    { id: 'inventario', label: 'Inventario', icon: Package },
    { id: 'activos', label: 'Activos Fijos', icon: Building2 },
    { id: 'reportes', label: 'Reportes', icon: FileText },
  ];

  const handleItemClick = (id: TabType) => {
    onSelectTab(id);
    onClose();
  };

  return (
    <>
      {/* Backdrop oscuro para móviles */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between select-none transition-transform duration-300 ease-in-out shrink-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-brand font-black text-sm shadow-sm ring-1 ring-slate-800 shrink-0 select-none pb-[1px]">
                Σ
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-brand font-extrabold text-lg tracking-[0.12em] text-slate-950 leading-none">
                  SUMMA
                </span>
                <span className="text-[9.5px] text-slate-500 font-semibold tracking-wider uppercase leading-none mt-1">
                  Simulador Contable
                </span>
              </div>
            </div>

            {/* Botón cerrar en móvil */}
            <button
              onClick={onClose}
              className="md:hidden text-slate-500 hover:text-slate-800 p-1 rounded-lg"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links con alto contraste y peso tipográfico */}
          <nav className="p-3.5 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all text-left ${
                    isActive
                      ? 'bg-slate-100 text-slate-950 font-bold shadow-2xs'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-slate-50 font-semibold'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-slate-950 stroke-[2.4]' : 'text-slate-600 stroke-[2]'
                    }`}
                  />
                  <span className="tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Simulator badge footer */}
        <div className="p-4 m-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Simulador Contable
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 font-medium">
            Partida doble estricta con normativa NIIF / VEN-NIF activa.
          </p>
        </div>
      </aside>
    </>
  );
};
