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
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* Tarjeta Ecuación Patrimonial */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Ecuación Patrimonial</h2>
            <p className="text-xs text-slate-400 mt-0.5">Activo = Pasivo + Patrimonio</p>
          </div>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            Equilibrado
          </span>
        </div>

        {/* Barra de progreso apilada */}
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 my-6">
          <div className="h-full bg-emerald-600 transition-all duration-500" style={{ width: '50%' }} title="Activo"></div>
          <div className="h-full bg-slate-400 transition-all duration-500" style={{ width: '15%' }} title="Pasivo"></div>
          <div className="h-full bg-slate-900 transition-all duration-500" style={{ width: '35%' }} title="Patrimonio"></div>
        </div>

        {/* Desglose de valores */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>Activo</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 num-font">
              {formatMoney(activo)}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              <span>Pasivo</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 num-font">
              {formatMoney(pasivo)}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <span className="w-2 h-2 rounded-full bg-slate-900"></span>
              <span>Patrimonio</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 num-font">
              {formatMoney(patrimonio)}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Inferior: Casos Prácticos y Últimos Asientos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Progreso de Casos Prácticos */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Progreso de Casos Prácticos</h3>
            <p className="text-xs text-slate-400 mt-0.5">3 de 8 casos completados</p>
          </div>

          <div className="mt-8 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Avance general</span>
              <span className="font-semibold text-slate-900 num-font">37.5%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-600 h-2 rounded-full transition-all duration-500" style={{ width: '37.5%' }}></div>
            </div>
          </div>

          <button
            onClick={onGoToDiario}
            className="mt-6 w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            Continuar Caso #04 en Libro Diario →
          </button>
        </div>

        {/* Últimos Asientos */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Últimos Asientos</h3>
            <button
              onClick={onGoToDiario}
              className="text-xs text-slate-500 hover:text-slate-900 font-medium"
            >
              Ver todos
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {RECENT_JOURNAL_ENTRIES.map((entry) => (
              <div key={entry.id} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 num-font">{entry.date}</span>
                  <span className="font-medium text-slate-800">
                    Asiento #{entry.number} · {entry.concept}
                  </span>
                </div>
                <div className="font-semibold text-slate-900 num-font">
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
