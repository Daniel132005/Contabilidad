import React, { useState } from 'react';
import { Currency } from '../types';
import { FIXED_ASSETS, BANK_RECONCILIATION_ROWS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  FileDown,
  Calendar,
  CheckCircle2,
  Wallet,
  Landmark,
  Plus,
  BookMarked
} from 'lucide-react';

interface ActivosFijosViewProps {
  currency: Currency;
}

export const ActivosFijosView: React.FC<ActivosFijosViewProps> = ({ currency }) => {
  const [subTab, setSubTab] = useState<'depreciacion' | 'conciliacion'>('depreciacion');
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number) => {
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs superiores */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-fit border border-slate-200 overflow-x-auto">
          <button
            onClick={() => setSubTab('depreciacion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              subTab === 'depreciacion'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Depreciación de Activos
          </button>
          <button
            onClick={() => setSubTab('conciliacion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              subTab === 'conciliacion'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Conciliación Bancaria & Caja Chica
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>Período Activo: Mayo 2024</span>
        </div>
      </div>

      {subTab === 'depreciacion' ? (
        /* VISTA 1: DEPRECIACIÓN DE ACTIVOS FIJOS (NIC 16) */
        <div className="space-y-6">
          {/* Cabecera */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Libro Auxiliar · NIC 16 / Propiedad, Planta y Equipo
              </span>
              <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
                Activos Fijos & Conciliación
              </h1>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Control de propiedad, planta y equipo, cálculo de vida útil y depreciación acumulada sistemática.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-xl shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Cuentas Reguladoras Conciliadas</span>
            </div>
          </div>

          {/* 3 Tarjetas KPI Métricas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Costo Adquisición Total
              </div>
              <div className="text-2xl font-bold text-slate-900 num-font mt-1">
                {formatMoney(87400.00)}
              </div>
              <div className="text-xs text-slate-400 mt-2">Valor histórico registrado en libros contables</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Depreciación Acumulada
              </div>
              <div className="text-2xl font-bold text-slate-900 num-font mt-1 flex items-baseline gap-2">
                <span>{formatMoney(28950.00)}</span>
                <span className="text-xs font-normal text-slate-400">33.1% del valor total</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-slate-900 h-1.5 rounded-full" style={{ width: '33.1%' }}></div>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Valor Neto en Libros (VNL)
              </div>
              <div className="text-2xl font-bold text-slate-900 num-font mt-1">
                {formatMoney(58450.00)}
              </div>
              <div className="text-xs text-emerald-700 mt-2 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Valor balance en regla y conciliado</span>
              </div>
            </div>
          </div>

          {/* Tabla de Cédula de Activos */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[650px]">
                <thead>
                  <tr className="border-b border-slate-200/70 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                    <th className="py-3 px-5">Activo / Especificación</th>
                    <th className="py-3 px-4 text-right">Costo Adquisición</th>
                    <th className="py-3 px-4 w-44">Vida Útil Consumida</th>
                    <th className="py-3 px-4 text-right">Dep. Mensual</th>
                    <th className="py-3 px-4 text-right">Dep. Acumulada</th>
                    <th className="py-3 px-5 text-right">Valor en Libros</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FIXED_ASSETS.map((asset) => {
                    const percent = Math.round((asset.consumedMonths / asset.totalMonths) * 100);
                    return (
                      <tr key={asset.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-slate-900">{asset.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            <span className="font-mono text-slate-600">{asset.accountCode}</span> · {asset.specification}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right font-medium text-slate-800 num-font">
                          {formatMoney(asset.acquisitionCost)}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 num-font">
                            <span>{asset.consumedMonths} / {asset.totalMonths} meses</span>
                            <span className="font-semibold text-slate-800">{percent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-slate-900 h-1.5 rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right text-slate-600 num-font">
                          {formatMoney(asset.monthlyDepreciation)}/m
                        </td>

                        <td className="py-3.5 px-4 text-right font-semibold text-slate-900 num-font">
                          {formatMoney(asset.accruedDepreciation)}
                        </td>

                        <td className="py-3.5 px-5 text-right font-bold text-slate-900 num-font">
                          {formatMoney(asset.netBookValue)}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Totales Cédula */}
                  <tr className="bg-slate-50/80 font-semibold border-t-2 border-slate-200">
                    <td className="py-3.5 px-5 uppercase text-[11px] text-slate-700">
                      Totales Cédula Activos Fijos
                    </td>
                    <td className="py-3.5 px-4 text-right num-font font-bold text-slate-900">
                      {formatMoney(87400.00)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 font-normal">
                      4 activos en explotación
                    </td>
                    <td className="py-3.5 px-4 text-right num-font text-slate-700">
                      {formatMoney(1185.00)}/m
                    </td>
                    <td className="py-3.5 px-4 text-right num-font font-bold text-slate-900">
                      {formatMoney(28950.00)}
                    </td>
                    <td className="py-3.5 px-5 text-right num-font font-bold text-slate-900">
                      {formatMoney(58450.00)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Barra de Acciones */}
            <div className="p-4 bg-slate-50/50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">
                Último devengo registrado: Cierre Mensual Anterior
              </span>
              <div className="flex items-center gap-2">
                <button className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-2xs transition-colors">
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Exportar Cédula (PDF / CSV)</span>
                </button>
                <button className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors">
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>Asentar Depreciación del Período</span>
                </button>
              </div>
            </div>
          </div>

          <DidacticBox
            title="Fundamento Didáctico: Método de Línea Recta (NIC 16)"
            description="La depreciación distribuye el costo menos el valor residual de manera uniforme durante la vida útil del activo, acreditando la cuenta reguladora 'Depreciación Acumulada' para reflejar el desgaste sin alterar el costo histórico. En el balance general, este saldo contra-activo reduce directamente la propiedad, planta y equipo para mostrar con veracidad el Valor Neto en Libros."
          />
        </div>
      ) : (
        /* VISTA 2: CONCILIACIÓN BANCARIA & CAJA CHICA (NIC 7) */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Control de Disponibilidades · Efectivo y Equivalentes (NIC 7)
              </span>
              <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
                Conciliación Bancaria & Caja Chica
              </h1>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Verificación de saldos bancarios y custodia de fondo fijo para operaciones menores.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-xl shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Saldo Conciliado (Diferencia: $0.00)</span>
            </div>
          </div>

          {/* Tarjeta Fondo Fijo de Caja Chica */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-slate-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Fondo Fijo de Caja Chica — Cta. 1.1.01.01
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                • Asignado: <strong className="text-slate-800 num-font">{formatMoney(500.00)}</strong> ·
                Disponible: <strong className="text-emerald-700 num-font">{formatMoney(380.00)} (76%)</strong> ·
                En custodia: <strong className="text-slate-800 num-font">{formatMoney(120.00)}</strong>
              </p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="text-right hidden sm:block">
                <div className="text-[11px] text-slate-400">Capacidad operativa</div>
                <div className="text-xs font-bold text-slate-800 num-font">76.0% líquido</div>
              </div>

              <button className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors">
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Reembolso / Reposición</span>
              </button>
            </div>
          </div>

          {/* Tabla Comparativa Lado a Lado (Extracto vs Libros) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Lado Izquierdo: Extracto Bancario */}
              <div>
                <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                      Extracto Bancario (Banco Mercantil Cta. Cte. #9812)
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 num-font">
                    Saldo extracto: {formatMoney(43750.00)}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {BANK_RECONCILIATION_ROWS.map((row, idx) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 num-font w-12">{row.date}</span>
                        <span className="font-medium text-slate-800">{row.bankConcept}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`num-font font-semibold ${row.bankAmount > 0 ? 'text-emerald-700' : 'text-slate-800'}`}>
                          {row.bankAmount > 0 ? '+' : ''}{formatMoney(row.bankAmount)}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/50 flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>{row.status}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lado Derecho: Libros Contables */}
              <div>
                <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                      Libros Contables (Cta. 1.1.01.02)
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 num-font">
                    Saldo Mayor: {formatMoney(43750.00)}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {BANK_RECONCILIATION_ROWS.map((row, idx) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 num-font w-12">{row.date}</span>
                        <span className="font-medium text-slate-800">{row.ledgerConcept}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`num-font font-semibold ${row.ledgerAmount > 0 ? 'text-emerald-700' : 'text-slate-800'}`}>
                          {row.ledgerAmount > 0 ? '+' : ''}{formatMoney(row.ledgerAmount)}
                        </span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Barra Inferior de Estado de Conciliación */}
            <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>
                  <strong>Partidas Conciliadas al 100%</strong> · Saldo Banco: {formatMoney(43750.00)} | Saldo Libros: {formatMoney(43750.00)}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-xs">
                  <span className="text-slate-400 uppercase text-[10px] tracking-wider block">Diferencia Neta</span>
                  <span className="font-bold text-emerald-700 num-font text-sm">$0.00</span>
                </div>

                <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors">
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Exportar Cédula de Conciliación (PDF)</span>
                </button>
              </div>
            </div>
          </div>

          <DidacticBox
            title="Fundamento Didáctico: La Conciliación Bancaria no es un Asiento"
            description="La conciliación es un instrumento de control interno extracontable. Solo las partidas originadas por el banco y no registradas previamente en la entidad (como comisiones bancarias o transferencias no notificadas) requieren la emisión de un Asiento de Diario en el Libro Diario."
          />
        </div>
      )}
    </div>
  );
};
