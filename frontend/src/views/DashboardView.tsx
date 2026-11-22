import React from 'react';
import { Currency } from '../types';
import { RECENT_JOURNAL_ENTRIES } from '../data/mockData';

interface DashboardViewProps {
  currency: Currency;
  onGoToDiario: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currency, onGoToDiario }) => {
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5; // Tasa referencial BCV/simulada

  const activo = 48250.00 * multiplier;
  const pasivo = 14100.00 * multiplier;
  const patrimonio = 34150.00 * multiplier;

  const formatMoney = (val: number) => {
    return `${symbol} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-1">
      {/* Tarjeta Ecuación Patrimonial */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-brand font-bold tracking-wide text-slate-950">Ecuación Patrimonial</h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Activo = Pasivo + Patrimonio</p>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            Equilibrado
          </span>
        </div>

        {/* Barra de progreso apilada */}
        <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-100 my-4 sm:my-6">
          <div className="h-full bg-emerald-600 transition-all duration-500" style={{ width: '50%' }} title="Activo"></div>
          <div className="h-full bg-slate-400 transition-all duration-500" style={{ width: '15%' }} title="Pasivo"></div>
          <div className="h-full bg-slate-900 transition-all duration-500" style={{ width: '35%' }} title="Patrimonio"></div>
        </div>

        {/* Desglose de valores responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 divide-y sm:divide-y-0 divide-slate-100">
          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0"></span>
              <span>Activo</span>
            </div>
            <div className="text-xl font-bold text-slate-950 num-font">
              {formatMoney(activo)}
            </div>
          </div>

          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shrink-0"></span>
              <span>Pasivo</span>
            </div>
            <div className="text-xl font-bold text-slate-950 num-font">
              {formatMoney(pasivo)}
            </div>
          </div>

          <div className="pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-900 shrink-0"></span>
              <span>Patrimonio</span>
            </div>
            <div className="text-xl font-bold text-slate-950 num-font">
              {formatMoney(patrimonio)}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Inferior: Casos Prácticos y Últimos Asientos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progreso de Casos Prácticos */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-brand font-bold tracking-wide text-slate-950">Progreso de Casos Prácticos</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">3 de 8 casos completados</p>
          </div>

          <div className="my-6 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Avance general</span>
              <span className="font-bold text-slate-950 num-font text-sm">37.5%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500" style={{ width: '37.5%' }}></div>
            </div>
          </div>

          <button
            onClick={onGoToDiario}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Continuar Caso #04 en Libro Diario →
          </button>
        </div>

        {/* Últimos Asientos */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-brand font-bold tracking-wide text-slate-950">Últimos Asientos</h3>
            <button
              onClick={onGoToDiario}
              className="text-xs text-slate-600 hover:text-slate-950 font-semibold"
            >
              Ver todos
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {RECENT_JOURNAL_ENTRIES.map((entry) => (
              <div key={entry.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-slate-500 font-medium num-font shrink-0">{entry.date}</span>
                  <span className="font-semibold text-slate-800 truncate">
                    Asiento #{entry.number} · {entry.concept}
                  </span>
                </div>
                <div className="font-bold text-slate-950 num-font shrink-0">
                  {formatMoney(entry.amount * multiplier)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
