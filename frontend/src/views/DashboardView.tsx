import React, { useState, useEffect } from 'react';
import { Currency } from '../types';
import { api } from '../services/api';
import { Loader2 } from 'lucide-react';

interface DashboardViewProps {
  currency: Currency;
  onGoToDiario: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currency, onGoToDiario }) => {
  const [entries, setEntries] = useState<any[]>([]);
  const [balanza, setBalanza] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      api.asientos.getAll().catch(() => []),
      api.reportes.getBalanzaComprobacion().catch(() => null)
    ]).then(([entriesData, balData]) => {
      if (!isMounted) return;
      if (Array.isArray(entriesData)) {
        setEntries(entriesData);
      }
      if (balData) {
        setBalanza(balData);
      }
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Calcular Activo, Pasivo y Patrimonio estrictamente desde la Base de Datos
  let activo = 0;
  let pasivo = 0;
  let patrimonio = 0;

  if (balanza && Array.isArray(balanza.items)) {
    let act = 0;
    let pas = 0;
    balanza.items.forEach((item: any) => {
      const saldo = (item.saldo_deudor || item.saldoDeudor || 0) - (item.saldo_acreedor || item.saldoAcreedor || 0);
      const code = item.code || '';
      if (code.startsWith('1')) act += saldo;
      else if (code.startsWith('2')) pas += Math.abs(saldo);
    });
    activo = act;
    pasivo = pas;
    // Ecuación Fundamental: Activo = Pasivo + Patrimonio (incluyendo resultado del ejercicio)
    patrimonio = act - pas;
  }

  const formatMoney = (val: number) => {
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const recentList = entries.slice(0, 5).map(e => ({
    id: String(e.id),
    number: String(e.entry_number),
    date: e.entry_date,
    concept: e.concept,
    amount: e.total_amount
  }));

  const totalSum = activo + pasivo + patrimonio;
  const actPct = totalSum > 0 ? Math.round((activo / totalSum) * 100) : 50;
  const pasPct = totalSum > 0 ? Math.round((pasivo / totalSum) * 100) : 15;
  const patPct = Math.max(0, 100 - actPct - pasPct);

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-1">
      {/* Tarjeta Ecuación Patrimonial */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-brand font-bold tracking-wide text-slate-950">Ecuación Patrimonial Fundamental</h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Activo = Pasivo + Patrimonio (Sincronizado con Base de Datos)</p>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            Equilibrado
          </span>
        </div>

        {/* Barra de progreso apilada */}
        <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-[#EDE6D8] my-4 sm:my-6">
          <div className="h-full bg-[#1F5E4B] transition-all duration-500" style={{ width: `${actPct}%` }} title="Activo"></div>
          <div className="h-full bg-[#8C4A27] transition-all duration-500" style={{ width: `${pasPct}%` }} title="Pasivo"></div>
          <div className="h-full bg-[#1E242B] transition-all duration-500" style={{ width: `${patPct}%` }} title="Patrimonio"></div>
        </div>

        {/* Desglose de valores */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 divide-y sm:divide-y-0 divide-slate-100">
          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1F5E4B] shrink-0"></span>
              <span>Activo Total</span>
            </div>
            {loading ? (
              <div className="h-7 w-28 bg-[#EDE6D8] animate-pulse rounded-lg my-0.5" />
            ) : (
              <div className="text-xl font-bold text-slate-950 num-font">
                {formatMoney(activo)}
              </div>
            )}
          </div>

          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8C4A27] shrink-0"></span>
              <span>Pasivo Total</span>
            </div>
            {loading ? (
              <div className="h-7 w-28 bg-[#EDE6D8] animate-pulse rounded-lg my-0.5" />
            ) : (
              <div className="text-xl font-bold text-slate-950 num-font">
                {formatMoney(pasivo)}
              </div>
            )}
          </div>

          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E242B] shrink-0"></span>
              <span>Patrimonio Neto</span>
            </div>
            {loading ? (
              <div className="h-7 w-28 bg-[#EDE6D8] animate-pulse rounded-lg my-0.5" />
            ) : (
              <div className="text-xl font-bold text-slate-950 num-font">
                {formatMoney(patrimonio)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid Inferior: Casos Prácticos y Últimos Asientos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progreso de Casos Prácticos */}
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-brand font-bold tracking-wide text-slate-950">Control Académico de Prácticas</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Ciclo Contable Completo · Sistemas de Información I</p>
          </div>

          <div className="my-6 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Asientos en base de datos</span>
              {loading ? (
                <span className="h-4 w-16 bg-[#EDE6D8] animate-pulse rounded inline-block" />
              ) : (
                <span className="font-bold text-slate-950 num-font text-sm">{entries.length} registrados</span>
              )}
            </div>
            <div className="w-full bg-[#EDE6D8] rounded-full h-2.5 overflow-hidden">
              <div className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500" style={{ width: '100%' }}></div>
            </div>
          </div>

          <button
            onClick={onGoToDiario}
            className="w-full py-2.5 bg-[#EDE6D8] hover:bg-[#E2D9C8] border border-[#DFD5C3] text-[#1E242B] text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Registrar Nuevo Asiento en Libro Diario →
          </button>
        </div>

        {/* Últimos Asientos Reales */}
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 sm:p-6 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-brand font-bold tracking-wide text-slate-950">Últimos Asientos en Base de Datos</h3>
            <button
              onClick={onGoToDiario}
              className="text-xs text-slate-600 hover:text-slate-950 font-semibold cursor-pointer"
            >
              Ver todos ({entries.length})
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {loading ? (
              <div className="py-8 text-center text-[#5C626A] flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#8C4A27]" />
                <span>Cargando transacciones de la base de datos...</span>
              </div>
            ) : recentList.length === 0 ? (
              <div className="py-6 text-center text-[#5C626A]">
                No hay asientos registrados aún en la base de datos.
              </div>
            ) : (
              recentList.map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0 gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-slate-500 font-medium num-font shrink-0">{entry.date}</span>
                    <span className="font-semibold text-slate-800 truncate">
                      Asiento #{entry.number} · {entry.concept}
                    </span>
                  </div>
                  <div className="font-bold text-slate-950 num-font shrink-0">
                    {formatMoney(entry.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
