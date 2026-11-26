import React from 'react';
import { Currency, AuthUser } from '../types';
import { Menu, LogOut, GraduationCap, UserCheck } from 'lucide-react';

interface TopbarProps {
  breadcrumb: string;
  currency: Currency;
  onToggleCurrency: (c: Currency) => void;
  onOpenSidebar: () => void;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  breadcrumb,
  currency,
  onToggleCurrency,
  onOpenSidebar,
  user,
  onLogout
}) => {
  const isDocente = user?.role === 'DOCENTE';

  return (
    <header className="h-14 border-b border-[#DFD5C3] bg-[#F7F3EB]/90 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* Botón hamburguesa para móvil y tablet */}
        <button
          onClick={onOpenSidebar}
          className="md:hidden text-[#1E242B] hover:text-[#1E242B] p-1.5 -ml-1 rounded-lg hover:bg-[#EAE2D3] transition-colors shrink-0"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="text-xs font-semibold text-[#5C626A] flex items-center gap-1.5 truncate">
          <span className="truncate">{breadcrumb}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Información del Usuario y Rol */}
        {user && (
          <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl shadow-2xs">
            <div className={`p-1 rounded-lg ${isDocente ? 'bg-[#FAF0EA] text-[#8C4A27] border border-[#ECD4C7]' : 'bg-[#E8F2EC] text-[#1F5E4B] border border-[#C6DFD2]'}`}>
              {isDocente ? <GraduationCap className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
            </div>
            <div className="text-left">
              <div className="text-[11px] font-bold text-[#1E242B] leading-tight">
                {user.fullName}
              </div>
              <div className="text-[9.5px] text-[#5C626A] font-medium leading-tight">
                {user.ci} · <span className={`font-bold ${isDocente ? 'text-[#8C4A27]' : 'text-[#1F5E4B]'}`}>{user.role}</span>
              </div>
            </div>
          </div>
        )}

        {/* Currency Switcher pill */}
        <div className="flex items-center bg-[#EDE6D8] p-0.5 rounded-lg border border-[#DFD5C3]">
          <button
            onClick={() => onToggleCurrency('USD')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
              currency === 'USD'
                ? 'bg-[#FAF7F2] text-[#1E242B] shadow-xs'
                : 'text-[#5C626A] hover:text-[#1E242B]'
            }`}
          >
            USD
          </button>
          <button
            onClick={() => onToggleCurrency('VES')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
              currency === 'VES'
                ? 'bg-[#FAF7F2] text-[#1E242B] shadow-xs'
                : 'text-[#5C626A] hover:text-[#1E242B]'
            }`}
          >
            VES
          </button>
        </div>

        {/* Botón Cerrar Sesión */}
        {onLogout && (
          <button
            onClick={onLogout}
            title="Cerrar Sesión"
            className="p-1.5 rounded-xl border border-[#DFD5C3] bg-[#FAF7F2] hover:bg-[#FDF2F0] hover:border-[#F2CBC4] text-[#7C766C] hover:text-[#9B2C1C] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
