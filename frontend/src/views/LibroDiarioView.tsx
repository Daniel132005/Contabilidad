import React, { useState } from 'react';
import { Currency, JournalEntryLineItem } from '../types';
import { INITIAL_JOURNAL_ENTRY, INITIAL_ACCOUNTS } from '../data/mockData';
import { Info, Plus, Trash2, CheckCircle2 } from 'lucide-react';

interface LibroDiarioViewProps {
  currency: Currency;
}

export const LibroDiarioView: React.FC<LibroDiarioViewProps> = ({ currency }) => {
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const [lines, setLines] = useState<JournalEntryLineItem[]>(INITIAL_JOURNAL_ENTRY.lines);
  const [successMsg, setSuccessMsg] = useState(false);

  // Cuentas imputables para el selector
  const postableAccounts = INITIAL_ACCOUNTS.filter((acc) => acc.isPostable);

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
          const selected = postableAccounts.find((a) => a.code === value);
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
    const firstAcc = postableAccounts[0];
    const newLine: JournalEntryLineItem = {
      id: `l-${Date.now()}`,
      accountId: firstAcc.id,
      accountCode: firstAcc.code,
      accountName: firstAcc.name,
      accountPath: firstAcc.categoryPath || '',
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

  const handlePostEntry = () => {
    if (!isBalanced) return;
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3500);
  };

  const formatAmount = (val: number) => {
    if (val === 0) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="max-w-4xl mx-auto py-3 space-y-4">
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>¡Asiento #04 registrado con éxito en el Libro Diario y sincronizado con el Libro Mayor!</span>
        </div>
      )}

      {/* Tarjeta Contenedora Principal */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Cabecera del Asiento */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-900">
            <span className="font-brand font-bold tracking-wide text-base text-slate-950">Registro de Asiento</span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-slate-600 font-semibold text-xs">Asiento #04</span>
          </div>
          <span className="text-xs text-slate-500 font-medium num-font">{INITIAL_JOURNAL_ENTRY.date}</span>
        </div>

        <div className="p-6 space-y-6">
          {/* Instrucción del Caso Práctico */}
          <div className="bg-slate-50/80 border border-slate-200/60 rounded-xl p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{INITIAL_JOURNAL_ENTRY.description}</p>
          </div>

          {/* Tabla de Movimientos */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Cuenta</th>
                  <th className="py-2.5 px-3">Auxiliar</th>
                  <th className="py-2.5 px-3 text-right">Debe</th>
                  <th className="py-2.5 px-3 text-right">Haber</th>
                  <th className="py-2.5 px-1 text-center w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {lines.map((line) => (
                  <tr key={line.id} className="group hover:bg-slate-50/60 transition-colors">
                    {/* Selector de Cuenta */}
                    <td className="py-3 px-3">
                      <select
                        value={line.accountCode}
                        onChange={(e) => handleLineChange(line.id, 'accountCode', e.target.value)}
                        className="w-full font-medium text-slate-800 bg-transparent focus:outline-none focus:ring-1 focus:ring-slate-400 rounded px-1.5 py-1 text-xs cursor-pointer"
                      >
                        {postableAccounts.map((acc) => (
                          <option key={acc.id} value={acc.code}>
                            {acc.code} {acc.name}
                          </option>
                        ))}
                      </select>
                      <div className="text-[11px] text-slate-400 px-1.5 mt-0.5 truncate max-w-xs">
                        {line.accountPath}
                      </div>
                    </td>

                    {/* Auxiliar */}
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        value={line.auxiliary}
                        onChange={(e) => handleLineChange(line.id, 'auxiliary', e.target.value)}
                        placeholder="Tercero / Referencia"
                        className="w-full text-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-slate-300 rounded px-1.5 py-1 text-xs"
                      />
                    </td>

                    {/* Debe */}
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.debit === 0 ? '' : line.debit}
                        onChange={(e) => handleLineChange(line.id, 'debit', parseFloat(e.target.value) || 0)}
                        placeholder="—"
                        className="w-28 text-right font-medium text-slate-900 num-font bg-transparent focus:outline-none focus:ring-1 focus:ring-slate-300 rounded px-1.5 py-1 text-xs"
                      />
                    </td>

                    {/* Haber */}
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.credit === 0 ? '' : line.credit}
                        onChange={(e) => handleLineChange(line.id, 'credit', parseFloat(e.target.value) || 0)}
                        placeholder="—"
                        className="w-28 text-right font-medium text-slate-900 num-font bg-transparent focus:outline-none focus:ring-1 focus:ring-slate-300 rounded px-1.5 py-1 text-xs"
                      />
                    </td>

                    {/* Eliminar línea */}
                    <td className="py-3 px-1 text-center">
                      {lines.length > 2 && (
                        <button
                          onClick={() => removeLine(line.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 p-1 transition-opacity"
                          title="Eliminar línea"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Botón Agregar Línea */}
          <div>
            <button
              onClick={addLine}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors py-1 px-2 rounded-md hover:bg-slate-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar línea</span>
            </button>
          </div>
        </div>

        {/* Barra de Cuadre y Acción Asentar */}
        <div className="bg-slate-50/90 border-t border-slate-200 px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Indicador de Diferencia */}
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

          {/* Totales y Botón */}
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
              disabled={!isBalanced || lines.length < 2}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isBalanced
                  ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Asentar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
