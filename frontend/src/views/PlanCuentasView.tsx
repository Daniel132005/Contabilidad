import React, { useState } from 'react';
import { INITIAL_ACCOUNTS } from '../data/mockData';
import { AccountItem } from '../types';
import { DidacticBox } from '../components/DidacticBox';
import {
  Search,
  Plus,
  FileSpreadsheet,
  ArrowUpDown,
  CheckCircle2,
  FolderTree,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Layers,
  FileText
} from 'lucide-react';

export const PlanCuentasView: React.FC = () => {
  const [accounts] = useState<AccountItem[]>(INITIAL_ACCOUNTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'cuentas' | 'terceros' | 'impuestos'>('cuentas');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    '1': true,
    '1.1': true,
    '1.1.01': true,
    '1.2': true,
    '1.2.01': true,
    '2': true,
    '2.1': true,
    '2.1.01': true,
    '3': true,
    '3.1': true,
    '4': true,
    '4.1': true,
    '5': true,
    '5.1': true,
  });

  const toggleNode = (code: string) => {
    setExpandedNodes((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const toggleAll = () => {
    const allExpanded = Object.values(expandedNodes).every(Boolean);
    const newState: Record<string, boolean> = {};
    accounts.forEach((a) => {
      newState[a.code] = !allExpanded;
    });
    setExpandedNodes(newState);
  };

  // Filtrado por clase (Activo, Pasivo, etc.) y por término de búsqueda
  const filteredAccounts = accounts.filter((acc) => {
    if (selectedClassFilter !== 'all') {
      if (!acc.code.startsWith(selectedClassFilter)) return false;
    }
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return acc.code.toLowerCase().includes(term) || acc.name.toLowerCase().includes(term);
  });

  const totalCuentas = accounts.length;
  const imputablesActivas = accounts.filter((a) => a.isPostable).length;

  const classFilters = [
    { id: 'all', label: 'Todas las Cuentas', count: 15 },
    { id: '1', label: '1 · Activos', count: 7 },
    { id: '2', label: '2 · Pasivos', count: 2 },
    { id: '3', label: '3 · Patrimonio', count: 1 },
    { id: '4', label: '4 · Ingresos', count: 2 },
    { id: '5', label: '5 · Gastos y Costos', count: 3 },
  ];

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs superiores de navegación */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-fit border border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('cuentas')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeSubTab === 'cuentas'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-700 hover:text-slate-950'
          }`}
        >
          Plan de Cuentas
        </button>
        <button
          onClick={() => setActiveSubTab('terceros')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
            activeSubTab === 'terceros'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Terceros (Clientes / Proveedores)
        </button>
        <button
          onClick={() => setActiveSubTab('impuestos')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
            activeSubTab === 'impuestos'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          % Impuestos y Retenciones
        </button>
      </div>

      {/* Cabecera & Métricas */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
            COA · Catálogo Maestro Contable
          </span>
          <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
            Plan de Cuentas
          </h1>
          <p className="text-xs text-slate-600 font-medium mt-1">
            Estructura jerárquica estandarizada según NIIF / VEN-NIF para registros contables de la entidad.
          </p>
        </div>

        {/* Tarjetas KPI Superiores */}
        <div className="flex items-center gap-3">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xs">
            <FolderTree className="w-4 h-4 text-slate-500" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Cuentas Totales
              </div>
              <div className="text-sm font-extrabold text-slate-950 num-font">{totalCuentas} cuentas</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Imputables
              </div>
              <div className="text-sm font-extrabold text-emerald-700 num-font">{imputablesActivas} activas</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtro Rápido por Clase (Activo, Pasivo, etc.) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {classFilters.map((cf) => (
          <button
            key={cf.id}
            onClick={() => setSelectedClassFilter(cf.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedClassFilter === cf.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-950'
            }`}
          >
            <span>{cf.label}</span>
            <span
              className={`ml-1.5 px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                selectedClassFilter === cf.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {cf.count}
            </span>
          </button>
        ))}
      </div>

      {/* Barra de Búsqueda y Acciones */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Buscador */}
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por código o nombre..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-12 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 shadow-2xs font-medium"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 rounded border border-slate-200">
            ⌘K
          </kbd>
        </div>

        {/* Botones de acción */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={toggleAll}
            className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
            <span>Alternar Todo</span>
          </button>

          <button className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors">
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
            <span>Carga Masiva</span>
          </button>

          <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors">
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Cuenta</span>
          </button>
        </div>
      </div>

      {/* Leyenda Didáctica Rápida */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50/90 border border-slate-200 rounded-xl p-3">
        <div className="flex items-center gap-2 text-slate-700">
          <Layers className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            <strong className="text-slate-900">Cuentas Sintéticas (Grupo / Rubro):</strong> Acumulan y totalizan saldos. No reciben asientos.
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong className="text-slate-900">Cuentas Imputables (Detalle):</strong> Hojas finales donde se registra dinero en el Libro Diario.
          </span>
        </div>
      </div>

      {/* Tabla del Árbol de Cuentas Refactorizada */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider bg-slate-50/80">
                <th className="py-3 px-5 w-48">Código</th>
                <th className="py-3 px-4">Nombre de la Cuenta</th>
                <th className="py-3 px-4 w-32">Naturaleza</th>
                <th className="py-3 px-4 w-44 text-center">Tipo / Función</th>
                <th className="py-3 px-4 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAccounts.map((account) => {
                const isGroup = account.levelType === 'GRUPO';
                const isSubGroup = account.levelType === 'SUBGRUPO';
                const isRubro = account.levelType === 'RUBRO';
                const isDetalle = account.levelType === 'DETALLE';
                const isExpanded = expandedNodes[account.code] ?? true;

                // Estilo diferenciado por jerarquía
                if (isGroup) {
                  return (
                    <tr
                      key={account.id}
                      className="bg-slate-100/90 border-t-2 border-b border-slate-200 hover:bg-slate-200/70 transition-colors"
                    >
                      <td className="py-3 px-5 num-font font-black text-slate-950 text-sm">
                        <button
                          onClick={() => toggleNode(account.code)}
                          className="flex items-center gap-2 font-mono font-bold hover:text-slate-700"
                        >
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-700" /> : <ChevronRight className="w-4 h-4 text-slate-700" />}
                          <span>{account.code}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-950 text-sm tracking-wide uppercase">
                        {account.name}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {account.nature}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-slate-900 text-white">
                          GRUPO RAÍZ
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button className="text-slate-500 hover:text-slate-900 p-1">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                }

                // Subgrupos, Rubros y Cuentas de Detalle
                const indentPadding =
                  isSubGroup ? 'pl-8' :
                  isRubro ? 'pl-12' : 'pl-16';

                return (
                  <tr
                    key={account.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      isSubGroup ? 'bg-slate-50/40 font-semibold' : ''
                    }`}
                  >
                    {/* Código con guía de árbol */}
                    <td className={`py-3 px-5 num-font ${indentPadding}`}>
                      <div className="flex items-center gap-2">
                        {!isDetalle ? (
                          <button
                            onClick={() => toggleNode(account.code)}
                            className="text-slate-500 hover:text-slate-900 p-0.5 rounded transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                        ) : (
                          <span className="text-slate-300 font-mono text-xs select-none">└──</span>
                        )}
                        <span
                          className={`font-mono ${
                            isDetalle
                              ? 'font-medium text-slate-700'
                              : isSubGroup
                              ? 'font-bold text-slate-900'
                              : 'font-semibold text-slate-800'
                          }`}
                        >
                          {account.code}
                        </span>
                      </div>
                    </td>

                    {/* Nombre de la Cuenta */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`${
                            isDetalle
                              ? 'text-slate-800 font-medium'
                              : isSubGroup
                              ? 'text-slate-950 font-bold'
                              : 'text-slate-900 font-semibold'
                          }`}
                        >
                          {account.name}
                        </span>

                        {account.isReguladora && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Reguladora: Resta (-) a este rubro
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Naturaleza */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          account.nature === 'Deudora'
                            ? 'bg-blue-50 text-blue-800 border border-blue-100'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {account.nature}
                      </span>
                    </td>

                    {/* Tipo / Función Didáctica */}
                    <td className="py-3 px-4 text-center">
                      {isDetalle ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Imputable al Diario</span>
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-slate-100 text-slate-600 border border-slate-200">
                          {account.levelType} (Sintética)
                        </span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="py-3 px-4 text-center">
                      <button className="text-slate-400 hover:text-slate-700 p-1 rounded transition-colors">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer explicativo */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Solo las cuentas marcadas en verde reciben movimientos contables</span>
          </div>
          <div className="font-mono text-slate-600">5 Grupos Raíz · Nomenclatura: 4 Niveles</div>
        </div>
      </div>

      {/* Caja Didáctica de Codificación */}
      <DidacticBox
        title="Norma Didáctica de Codificación"
        tag="Principio de Paridad"
        description="Las cuentas sintéticas (Nivel 1 al 3) acumulan saldos para emitir Estados Financieros. Únicamente las cuentas clasificadas como Detalle (Imputable) pueden recibir asientos en el Libro Diario. Las cuentas reguladoras (ej. Depreciación Acumulada) restan a su rubro directo conservando naturaleza contraria."
      />
    </div>
  );
};
