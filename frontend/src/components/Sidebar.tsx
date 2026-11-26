import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  BookOpen,
  Network,
  Package,
  Building2,
  FileText,
  GraduationCap,
  X
} from 'lucide-react';

export type TabType = 'dashboard' | 'diario' | 'cuentas' | 'inventario' | 'activos' | 'reportes' | 'evaluacion';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isOpen: boolean;
  onClose: () => void;
  userRole?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, isOpen, onClose, userRole }) => {
  const allMenuItems: { id: TabType; label: string; icon: React.ElementType; onlyDocente?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'diario', label: 'Libro Diario', icon: BookOpen },
    { id: 'cuentas', label: 'Plan de Cuentas', icon: Network },
    { id: 'inventario', label: 'Inventario (Kardex)', icon: Package },
    { id: 'activos', label: 'Activos & Tesorería', icon: Building2 },
    { id: 'reportes', label: 'Reportes y Balanza', icon: FileText },
    { id: 'evaluacion', label: 'Evaluación Docente', icon: GraduationCap, onlyDocente: true },
  ];

  // Filtrar elementos según el rol del usuario (El estudiante no ve la evaluación con soluciones maestras)
  const menuItems = allMenuItems.filter(item => {
    if (item.onlyDocente && userRole !== 'DOCENTE') return false;
    return true;
  });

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
          className="fixed inset-0 bg-[#1E242B]/40 backdrop-blur-xs z-30 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Drawer con superficie marfil/beige suave #F7F3EB y bordes arena #DFD5C3 */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-[#F7F3EB] border-r border-[#DFD5C3] flex flex-col justify-between select-none transition-transform duration-300 ease-in-out shrink-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-[#E2D9C8]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1E242B] text-[#FAF7F2] flex items-center justify-center font-brand font-black text-sm shadow-xs ring-1 ring-[#1E242B]/10 shrink-0 select-none pb-[1px]">
                Σ
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-brand font-extrabold text-lg tracking-[0.14em] text-[#1E242B] leading-tight">
                  SUMMA
                </span>
                <span className="text-[9px] text-[#5C626A] font-semibold tracking-wider uppercase leading-none mt-1">
                  Simulador Contable
                </span>
              </div>
            </div>

            {/* Botón cerrar en móvil */}
            <button
              onClick={onClose}
              className="md:hidden text-[#5C626A] hover:text-[#1E242B] p-1 rounded-lg"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links con estética editorial cálida */}
          <nav className="p-3.5 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#EAE2D3] text-[#1E242B] font-bold shadow-2xs border border-[#DFD5C3]'
                      : 'text-[#5C626A] hover:text-[#1E242B] hover:bg-[#EFE9DC]/70 font-semibold'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-[#1F5E4B] stroke-[2.4]' : 'text-[#7C766C] stroke-[2]'
                    }`}
                  />
                  <span className="tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Simulator badge footer */}
        <div className="p-4 m-3 bg-[#FAF7F2] border border-[#DFD5C3] rounded-xl text-xs text-[#5C626A]">
          <div className="flex items-center gap-1.5 font-bold text-[#1E242B] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#1F5E4B] animate-pulse"></span>
            Simulador Contable Activo
          </div>
          <p className="text-[11px] leading-relaxed text-[#5C626A] font-medium">
            Partida doble estricta con normativa NIIF / VEN-NIF en tiempo real.
          </p>
        </div>
      </aside>
    </>
  );
};
