import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { INITIAL_ACCOUNTS } from '../data/mockData';
import { AccountItem, AccountNature, AccountLevelType } from '../types';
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
  Upload,
  AlertCircle,
  Loader2,
  X
} from 'lucide-react';

export const PlanCuentasView: React.FC = () => {
  const [accounts, setAccounts] = useState<AccountItem[]>(INITIAL_ACCOUNTS);
  const [, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'cuentas' | 'terceros' | 'impuestos'>('cuentas');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  
  // Estados para Carga Masiva (CSV / Excel)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estados para Crear Nueva Cuenta
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('ACTIVO');
  const [newNature, setNewNature] = useState('DEUDORA');
  const [newLevel] = useState(4);
  const [newIsPostable, setNewIsPostable] = useState(true);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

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

  // Cargar cuentas desde la base de datos real
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const data = await api.cuentas.getAll();
      if (Array.isArray(data) && data.length > 0) {
        const mapped: AccountItem[] = data.map((acc: any) => {
          let lvl: AccountLevelType = 'DETALLE';
          if (acc.level === 1) lvl = 'GRUPO';
          else if (acc.level === 2) lvl = 'SUBGRUPO';
          else if (acc.level === 3) lvl = 'RUBRO';

          const nat: AccountNature = acc.nature && acc.nature.toUpperCase().includes('ACREED') 
            ? 'Acreedora' 
            : 'Deudora';

          return {
            id: String(acc.id),
            code: acc.code,
            name: acc.name,
            nature: nat,
            levelType: lvl,
            isPostable: acc.is_postable,
            isReguladora: acc.is_reguladora,
            parentId: acc.parent_id ? String(acc.parent_id) : undefined,
          };
        });
        setAccounts(mapped);
      }
    } catch (err) {
      console.warn('No se pudo conectar a la API de cuentas, usando datos locales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const toggleNode = (code: string) => {
    setExpandedNodes((prev) => {
      const isCurrentlyExpanded = prev[code] !== false;
      return { ...prev, [code]: !isCurrentlyExpanded };
    });
  };

  const toggleAll = () => {
    const anyExpanded = accounts.some((a) => !a.isPostable && expandedNodes[a.code] !== false);
    const newState: Record<string, boolean> = {};
    accounts.forEach((a) => {
      if (!a.isPostable) {
        newState[a.code] = !anyExpanded;
      }
    });
    setExpandedNodes(newState);
  };

  // Manejo de Carga Masiva (CSV / Excel)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
      setUploadError(null);
    }
  };

  const handleExecuteUpload = async () => {
    if (!uploadFile) {
      setUploadError('Por favor seleccione un archivo CSV o Excel (.xlsx).');
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);
      const res = await api.cuentas.uploadFile(uploadFile);
      setUploadSuccess(`¡Importación exitosa! Se procesaron y guardaron ${res.imported_accounts} cuentas en la base de datos.`);
      setUploadFile(null);
      await fetchAccounts();
      setTimeout(() => {
        setIsUploadModalOpen(false);
        setUploadSuccess(null);
      }, 2500);
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Error al procesar el archivo. Verifique la estructura de columnas.';
      setUploadError(msg);
    } finally {
      setUploading(false);
    }
  };

  // Manejo de Creación de Cuenta Individual
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) {
      setCreateError('El código y el nombre son obligatorios.');
      return;
    }

    try {
      setCreating(true);
      setCreateError(null);
      await api.cuentas.create({
        code: newCode.trim(),
        name: newName.trim(),
        account_type: newType,
        nature: newNature,
        level: newLevel,
        is_postable: newIsPostable,
        is_reguladora: false
      });
      setIsCreateModalOpen(false);
      setNewCode('');
      setNewName('');
      await fetchAccounts();
    } catch (err: any) {
      setCreateError(err.response?.data?.detail || 'Error al crear la cuenta contable.');
    } finally {
      setCreating(false);
    }
  };

  // Filtrado por clase, búsqueda y colapso jerárquico
  const filteredAccounts = accounts.filter((acc) => {
    if (selectedClassFilter !== 'all') {
      if (!acc.code.startsWith(selectedClassFilter)) return false;
    }
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      return acc.code.toLowerCase().includes(term) || acc.name.toLowerCase().includes(term);
    }

    // Ocultar cuentas hijas si algún código ancestro está colapsado
    const parts = acc.code.split('.');
    let prefix = '';
    for (let i = 0; i < parts.length - 1; i++) {
      prefix = i === 0 ? parts[0] : `${prefix}.${parts[i]}`;
      if (expandedNodes[prefix] === false) {
        return false;
      }
    }
    return true;
  });

  const totalCuentas = accounts.length;
  const imputablesActivas = accounts.filter((a) => a.isPostable).length;

  const classFilters = [
    { id: 'all', label: 'Todas las Cuentas', count: totalCuentas },
    { id: '1', label: '1 · Activos', count: accounts.filter(a => a.code.startsWith('1')).length },
    { id: '2', label: '2 · Pasivos', count: accounts.filter(a => a.code.startsWith('2')).length },
    { id: '3', label: '3 · Patrimonio', count: accounts.filter(a => a.code.startsWith('3')).length },
    { id: '4', label: '4 · Ingresos', count: accounts.filter(a => a.code.startsWith('4')).length },
    { id: '5', label: '5 · Gastos y Costos', count: accounts.filter(a => a.code.startsWith('5')).length },
  ];

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs superiores de navegación */}
      <div className="flex items-center gap-1 bg-[#EDE6D8] p-1 rounded-xl w-full sm:w-fit border border-[#DFD5C3] overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('cuentas')}
          className={`px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'cuentas'
              ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
              : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
          }`}
        >
          Plan de Cuentas (Base de Datos)
        </button>
        <button
          onClick={() => setActiveSubTab('terceros')}
          className={`px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'terceros'
              ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
              : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
          }`}
        >
          Terceros (Clientes / Proveedores)
        </button>
        <button
          onClick={() => setActiveSubTab('impuestos')}
          className={`px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'impuestos'
              ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
              : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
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
            Estructura jerárquica estandarizada según NIIF / VEN-NIF persistida en Base de Datos Relacional.
          </p>
        </div>

        {/* Tarjetas KPI Superiores */}
        <div className="flex items-center gap-3">
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xs">
            <FolderTree className="w-4 h-4 text-slate-500" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Cuentas Totales
              </div>
              <div className="text-sm font-extrabold text-slate-950 num-font">{totalCuentas} registradas</div>
            </div>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xs">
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

      {/* Filtro Rápido por Clase */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {classFilters.map((cf) => (
          <button
            key={cf.id}
            onClick={() => setSelectedClassFilter(cf.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
              selectedClassFilter === cf.id
                ? 'bg-[#1E242B] text-[#FAF7F2] border-[#1E242B] shadow-2xs font-bold'
                : 'bg-[#FAF7F2] text-[#5C626A] border-[#DFD5C3] hover:bg-[#F2ECE1] hover:text-[#1E242B]'
            }`}
          >
            <span>{cf.label}</span>
            <span
              className={`ml-1.5 px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                selectedClassFilter === cf.id ? 'bg-[#343D46] text-[#FAF7F2]' : 'bg-[#EDE6D8] text-[#5C626A]'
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
            className="w-full bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl pl-9 pr-12 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1F5E4B] shadow-2xs font-medium"
          />
        </div>

        {/* Botones de acción */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={toggleAll}
            className="px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] hover:bg-[#F2ECE1] text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
            <span>Alternar Todo</span>
          </button>

          {/* Botón Carga Masiva (CSV / Excel) */}
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-3 py-2 bg-[#E8F2EC] border border-[#C6DFD2] hover:bg-[#D4E8DC] text-[#1F5E4B] rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#1F5E4B]" />
            <span>Carga Masiva (CSV / Excel)</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 bg-[#1F5E4B] hover:bg-[#184B3C] text-[#FAF7F2] rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs border border-[#184B3C]/30 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Cuenta</span>
          </button>
        </div>
      </div>

      {/* Modal de Carga Masiva */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-[#FAF7F2] rounded-2xl border border-[#E2D9C8] shadow-xl max-w-lg w-full p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Carga Masiva de Cuentas Contables</h3>
                  <p className="text-[11px] text-slate-500">Puebla el catálogo institucional desde un archivo Excel o CSV</p>
                </div>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#DFD5C3] hover:border-[#1F5E4B] bg-[#F2ECE1]/50 hover:bg-[#E8F2EC]/40 rounded-xl p-6 text-center cursor-pointer transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv, .xlsx, .xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-800">
                  {uploadFile ? uploadFile.name : 'Haz clic o arrastra tu archivo .CSV o .XLSX aquí'}
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Formatos soportados: CSV delimitado por comas o libro Excel (.xlsx)
                </p>
              </div>

              {/* Estructura esperada */}
              <div className="bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl p-3 text-[11px] text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block">Columnas requeridas en la cabecera:</span>
                <code className="text-slate-900 font-mono text-[10px] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#E2D9C8] block">
                  codigo, nombre, tipo, naturaleza, nivel, imputable, reguladora
                </code>
                <p className="text-[10px] text-slate-500 italic mt-0.5">
                  Ejemplo: 1.1.01.01 | Caja Chica | ACTIVO | DEUDORA | 4 | true | false
                </p>
              </div>

              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{uploadError}</span>
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{uploadSuccess}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={handleExecuteUpload}
                disabled={!uploadFile || uploading}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Importando...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Procesar Carga</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Crear Cuenta Individual */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-[#FAF7F2] rounded-2xl border border-[#E2D9C8] shadow-xl max-w-md w-full p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Crear Cuenta en el Plan de Cuentas</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Código Contable</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="ej. 1.1.02.05"
                  className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-3 py-2 text-xs font-mono text-slate-800 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Nombre de la Cuenta</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="ej. Anticipos a Proveedores"
                  className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Tipo de Cuenta</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2 py-2 text-xs text-slate-800 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                  >
                    <option value="ACTIVO">ACTIVO</option>
                    <option value="PASIVO">PASIVO</option>
                    <option value="PATRIMONIO">PATRIMONIO</option>
                    <option value="INGRESO">INGRESO</option>
                    <option value="GASTO">GASTO</option>
                    <option value="COSTO">COSTO</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Naturaleza</label>
                  <select
                    value={newNature}
                    onChange={(e) => setNewNature(e.target.value)}
                    className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2 py-2 text-xs text-slate-800 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                  >
                    <option value="DEUDORA">DEUDORA</option>
                    <option value="ACREEDORA">ACREEDORA</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="postableCheck"
                  checked={newIsPostable}
                  onChange={(e) => setNewIsPostable(e.target.checked)}
                  className="rounded text-slate-900 focus:ring-0"
                />
                <label htmlFor="postableCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Imputable directamente al Libro Diario (Detalle)
                </label>
              </div>

              {createError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs disabled:bg-slate-300"
                >
                  {creating ? 'Guardando...' : 'Crear Cuenta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla del Catálogo de Cuentas */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2D9C8] bg-[#F2ECE1]/60 text-[#5C626A] font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-44">Código</th>
                <th className="py-3 px-4">Nombre de la Cuenta</th>
                <th className="py-3 px-4 w-32">Naturaleza</th>
                <th className="py-3 px-4 w-44 text-center">Tipo / Función Contable</th>
                <th className="py-3 px-4 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAccounts.map((account) => {
                const isGroup = account.levelType === 'GRUPO';
                const isSubGroup = account.levelType === 'SUBGRUPO';
                const isDetalle = account.isPostable;

                return (
                  <tr
                    key={account.code}
                    className={`transition-colors hover:bg-[#F2ECE1]/50 ${
                      isGroup
                        ? 'bg-[#F2ECE1]/40 font-bold text-slate-950'
                        : isSubGroup
                        ? 'bg-[#FAF7F2] font-semibold text-slate-900'
                        : 'bg-[#FAF7F2] text-slate-700'
                    }`}
                  >
                    {/* Código con sangría según jerarquía */}
                    <td className="py-3 px-4">
                      <div
                        className="flex items-center gap-1.5"
                        style={{
                          paddingLeft:
                            account.levelType === 'GRUPO'
                              ? '0rem'
                              : account.levelType === 'SUBGRUPO'
                              ? '0.75rem'
                              : account.levelType === 'RUBRO'
                              ? '1.5rem'
                              : '2.25rem',
                        }}
                      >
                        {!isDetalle ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleNode(account.code);
                            }}
                            className="text-[#5C626A] hover:text-[#1E242B] hover:bg-[#EDE6D8] p-1 rounded-md transition-colors cursor-pointer"
                            title={expandedNodes[account.code] !== false ? "Contraer subcuentas" : "Expandir subcuentas"}
                          >
                            {expandedNodes[account.code] !== false ? (
                              <ChevronDown className="w-3.5 h-3.5 text-[#1E242B]" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-[#8C4A27]" />
                            )}
                          </button>
                        ) : (
                          <span className="text-[#B5AFA6] font-mono text-xs select-none pl-1">└──</span>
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
                            Reguladora (-)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Naturaleza */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          account.nature === 'Deudora'
                            ? 'bg-[#E8F2EC] text-[#1F5E4B] border border-[#C6DFD2]'
                            : 'bg-[#EDE6D8] text-[#1E242B] border border-[#DFD5C3]'
                        }`}
                      >
                        {account.nature}
                      </span>
                    </td>

                    {/* Tipo / Función Contable */}
                    <td className="py-3 px-4 text-center">
                      {isDetalle ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F2EC] text-[#1F5E4B] border border-[#C6DFD2] shadow-2xs">
                          <CheckCircle2 className="w-3 h-3 text-[#1F5E4B]" />
                          <span>Imputable (Recibe Asientos)</span>
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-[#EDE6D8] text-[#5C626A] border border-[#DFD5C3]">
                          {account.levelType === 'GRUPO'
                            ? 'Nivel 1 · Solo Agrupa'
                            : account.levelType === 'SUBGRUPO'
                            ? 'Nivel 2 · Solo Agrupa'
                            : 'Nivel 3 · Solo Agrupa'}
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
            <span>Cuentas imputables activas sincronizadas con la Base de Datos</span>
          </div>
          <div className="font-mono text-slate-600">{totalCuentas} Cuentas · Estándar SQL ANSI</div>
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
