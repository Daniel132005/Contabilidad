import React, { useState, useEffect } from 'react';
import { Currency, JournalEntryLineItem } from '../types';
import { api } from '../services/api';
import { INITIAL_ACCOUNTS } from '../data/mockData';
import { Plus, Trash2, CheckCircle2, AlertCircle, Loader2, BookOpen } from 'lucide-react';

interface LibroDiarioViewProps {
  currency: Currency;
}

export const LibroDiarioView: React.FC<LibroDiarioViewProps> = ({ currency }) => {
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const [accounts, setAccounts] = useState<any[]>(INITIAL_ACCOUNTS);
  const [entries, setEntries] = useState<any[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  // Formulario del nuevo asiento
  const [concept, setConcept] = useState('Venta de mercancía según factura #1040 con cobro 50% contado y 50% crédito');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<JournalEntryLineItem[]>([
    {
      id: 'l-1',
      accountId: '1',
      accountCode: '1.1.01.02',
      accountName: 'Banco Mercantil - Cta Cte',
      accountPath: 'Activo > Corriente > Efectivo',
      auxiliary: 'Ref: Depósito 4891',
      debit: 6250.00,
      credit: 0
    },
    {
      id: 'l-2',
      accountId: '2',
      accountCode: '1.1.02.01',
      accountName: 'Clientes Nacionales',
      accountPath: 'Activo > Corriente > Cuentas por Cobrar',
      auxiliary: 'Cliente: Comercializadora El Sol C.A.',
      debit: 6250.00,
      credit: 0
    },
    {
      id: 'l-3',
      accountId: '3',
      accountCode: '4.1.01.01',
      accountName: 'Ventas de Mercancía',
      accountPath: 'Ingresos > Ingresos Operacionales',
      auxiliary: 'Factura 1040',
      debit: 0,
      credit: 12500.00
    }
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Cargar cuentas y asientos reales
  const loadData = async () => {
    try {
      setLoadingEntries(true);
      const [accData, entriesData] = await Promise.all([
        api.cuentas.getAll().catch(() => INITIAL_ACCOUNTS),
        api.asientos.getAll().catch(() => [])
      ]);

      if (Array.isArray(accData) && accData.length > 0) {
        setAccounts(accData);
      }
      if (Array.isArray(entriesData)) {
        setEntries(entriesData);
      }
    } catch (err) {
      console.warn('Error al cargar datos del diario:', err);
    } finally {
      setLoadingEntries(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtrar cuentas imputables
  const postableAccounts = accounts.filter((acc: any) => acc.is_postable ?? acc.isPostable);

  // Cálculos en tiempo real
  const totalDebe = lines.reduce((acc, l) => acc + (Number(l.debit) || 0), 0);
  const totalHaber = lines.reduce((acc, l) => acc + (Number(l.credit) || 0), 0);
  const diferencia = Math.abs(totalDebe - totalHaber);
  const isBalanced = diferencia < 0.001;

  const handleLineChange = (id: string, field: keyof JournalEntryLineItem, value: any) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;

        if (field === 'accountCode') {
          const selected = postableAccounts.find((a: any) => a.code === value);
          return {
            ...line,
            accountCode: value,
            accountName: selected ? selected.name : line.accountName,
            accountPath: selected?.categoryPath || line.accountPath
          };
        }

        return { ...line, [field]: value };
      })
    );
  };

  const addLine = () => {
    const defaultAcc = postableAccounts[0] || { id: '0', code: '1.1.01.01', name: 'Caja Chica' };
    const newLine: JournalEntryLineItem = {
      id: `l-${Date.now()}`,
      accountId: String(defaultAcc.id),
      accountCode: defaultAcc.code,
      accountName: defaultAcc.name,
      accountPath: '',
      auxiliary: '',
      debit: 0,
      credit: 0
    };
    setLines([...lines, newLine]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 2) return;
    setLines(lines.filter((l) => l.id !== id));
  };

  // Enviar Asiento a la Base de Datos Real
  const handlePostEntry = async () => {
    if (!isBalanced) {
      setErrorMsg('El asiento contable está descuadrado. El Debe y el Haber deben ser idénticos.');
      return;
    }
    if (lines.length < 2) {
      setErrorMsg('Un asiento contable requiere al menos 2 cuentas para cumplir con la Partida Doble.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      let currentUserId: number | undefined = undefined;
      try {
        const stored = localStorage.getItem('summa_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.id) currentUserId = Number(parsed.id);
        }
      } catch (e) {}

      const payload = {
        date: entryDate,
        concept: concept.trim(),
        currency_code: currency,
        user_id: currentUserId,
        lines: lines.map((l) => ({
          account_code: l.accountCode,
          auxiliary: l.auxiliary || undefined,
          debit: Number(l.debit) || 0.0,
          credit: Number(l.credit) || 0.0,
        })),
      };

      const res = await api.asientos.create(payload);
      setSuccessMsg(`¡Asiento #${res.entry_number} asentado con éxito! Se mayorizó automáticamente en el Libro Mayor.`);
      
      // Limpiar formulario y recargar asientos
      setConcept('');
      await loadData();

      setTimeout(() => {
        setSuccessMsg(null);
      }, 4000);
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Error al asentar la transacción en la base de datos.';
      setErrorMsg(detail);
    } finally {
      setSubmitting(false);
    }
  };

  const formatAmount = (val: number) => {
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-8">
      {/* SECCIÓN 1: FORMULARIO DE ASENTAMIENTO */}
      <div className="space-y-4">
        {/* Cabecera del Documento */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Módulo Transaccional · Asiento Nuevo
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F2EC] text-[#1F5E4B] border border-[#C6DFD2]">
                Partida Doble Estricta
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-brand font-bold text-slate-950 mt-0.5">
              Registro en Libro Diario
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Fecha Asiento:</span>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="px-3 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl text-xs text-slate-800 font-medium shadow-2xs focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
            />
          </div>
        </div>

        {/* Concepto / Glosa */}
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs space-y-2">
          <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
            Concepto / Glosa de la Operación
          </label>
          <input
            type="text"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Descripción clara de la transacción mercantil..."
            className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium placeholder-slate-400 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
          />
        </div>

        {/* Notificaciones */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tabla de Partidas del Asiento */}
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2D9C8] bg-[#F2ECE1]/60 text-[#5C626A] font-bold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 w-60">Cuenta Contable</th>
                  <th className="py-3 px-4">Auxiliar / Documento</th>
                  <th className="py-3 px-4 w-36 text-right">Debe ({symbol})</th>
                  <th className="py-3 px-4 w-36 text-right">Haber ({symbol})</th>
                  <th className="py-3 px-4 w-12 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.map((line) => (
                  <tr key={line.id} className="hover:bg-[#F2ECE1]/40 transition-colors">
                    {/* Selector de Cuenta */}
                    <td className="py-2.5 px-4">
                      <select
                        value={line.accountCode}
                        onChange={(e) => handleLineChange(line.id, 'accountCode', e.target.value)}
                        className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                      >
                        {postableAccounts.map((acc: any) => (
                          <option key={acc.code} value={acc.code}>
                            {acc.code} · {acc.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Auxiliar */}
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        value={line.auxiliary}
                        onChange={(e) => handleLineChange(line.id, 'auxiliary', e.target.value)}
                        placeholder="ej. Factura / Tercero"
                        className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2.5 py-1.5 text-xs text-slate-700 focus:bg-[#FAF7F2] focus:outline-none"
                      />
                    </td>

                    {/* Debe */}
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.debit === 0 ? '' : line.debit}
                        onChange={(e) => handleLineChange(line.id, 'debit', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="w-full text-right bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                      />
                    </td>

                    {/* Haber */}
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.credit === 0 ? '' : line.credit}
                        onChange={(e) => handleLineChange(line.id, 'credit', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="w-full text-right bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                      />
                    </td>

                    {/* Eliminar fila */}
                    <td className="py-2.5 px-4 text-center">
                      <button
                        onClick={() => removeLine(line.id)}
                        disabled={lines.length <= 2}
                        className="text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-slate-400 p-1 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Botón Agregar Fila */}
          <div className="p-3 border-t border-[#E2D9C8] bg-[#F2ECE1]/40">
            <button
              onClick={addLine}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl flex items-center gap-1.5 shadow-2xs hover:bg-[#F2ECE1] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar Partida</span>
            </button>
          </div>

          {/* Barra de Cuadre y Acción Asentar */}
          <div className="bg-[#F2ECE1]/40 border-t border-[#E2D9C8] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isBalanced ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
                }`}
              ></span>
              <span
                className={`font-bold num-font text-sm ${
                  isBalanced ? 'text-emerald-800' : 'text-rose-700'
                }`}
              >
                Diferencia: {symbol} {(diferencia * multiplier).toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between sm:justify-end gap-3 sm:gap-6">
              <div className="text-xs text-slate-700 flex items-center gap-3 font-medium">
                <span>
                  Debe: <strong className="text-slate-950 font-bold num-font text-sm">{formatAmount(totalDebe)}</strong>
                </span>
                <span>·</span>
                <span>
                  Haber: <strong className="text-slate-950 font-bold num-font text-sm">{formatAmount(totalHaber)}</strong>
                </span>
              </div>

              <button
                onClick={handlePostEntry}
                disabled={!isBalanced || lines.length < 2 || submitting}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 ${
                  isBalanced && !submitting
                    ? 'bg-[#1F5E4B] hover:bg-[#184B3C] text-[#FAF7F2] border border-[#184B3C]/30 cursor-pointer'
                    : 'bg-[#EDE6D8] text-[#9A958A] border border-[#DFD5C3] cursor-not-allowed'
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Validando e Imputando...</span>
                  </>
                ) : (
                  <span>Asentar en Libro Diario</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: HISTORIAL DE ASIENTOS REGISTRADOS EN BASE DE DATOS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-600" />
            <h2 className="text-base font-bold text-slate-900">
              Asientos Contables Registrados ({entries.length})
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Sincronizados en tiempo real con la Base de Datos
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
          {loadingEntries ? (
            <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Cargando asientos de la base de datos...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No hay asientos registrados aún. Asienta tu primera transacción arriba.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2D9C8] bg-[#F2ECE1]/60 text-[#5C626A] font-bold text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4 w-28">N° Asiento</th>
                    <th className="py-3 px-4 w-28">Fecha</th>
                    <th className="py-3 px-4">Concepto / Glosa</th>
                    <th className="py-3 px-4 w-28 text-center">Partidas</th>
                    <th className="py-3 px-4 w-32 text-right">Monto Total</th>
                    <th className="py-3 px-4 w-28 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((e: any) => (
                    <tr key={e.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        #{e.entry_number}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {e.entry_date}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        <div>{e.concept}</div>
                        {e.student_name && e.student_name !== 'Apertura General' && (
                          <span className="inline-block mt-1 text-[10px] text-[#8C4A27] font-semibold bg-[#FAF0EA] px-2 py-0.5 rounded-md border border-[#ECD4C7]">
                            Alumno: {e.student_name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-mono">
                          {e.lines_count} líneas
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-950">
                        {formatAmount(e.total_amount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Cuadrado</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
