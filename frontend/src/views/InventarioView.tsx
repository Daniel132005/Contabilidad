import React, { useState } from 'react';
import { Currency, ValuationMethod } from '../types';
import { KARDEX_ITEMS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  Laptop,
  CheckCircle2,
  Filter,
  FileDown,
  Info,
  PackageCheck,
  Coins,
  ShieldCheck
} from 'lucide-react';

interface InventarioViewProps {
  currency: Currency;
}

export const InventarioView: React.FC<InventarioViewProps> = ({ currency }) => {
  const [method, setMethod] = useState<ValuationMethod>('PEPS');
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number | undefined) => {
    if (val === undefined || val === null) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getMethodDescription = () => {
    switch (method) {
      case 'PEPS':
        return 'Primeras Entradas, Primeras Salidas — Lotes más antiguos son asignados al Costo de Ventas primero. PERÍODO: OCTUBRE 2024';
      case 'UEPS':
        return 'Últimas Entradas, Primeras Salidas — Lotes más recientes son asignados al Costo de Ventas primero (Simulación académica). PERÍODO: OCTUBRE 2024';
      case 'PROMEDIO':
        return 'Promedio Ponderado Móvil — Cada nueva entrada recalcula el costo unitario medio ponderado de las existencias. PERÍODO: OCTUBRE 2024';
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Cabecera del Módulo */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
            Libro Auxiliar · NIC 2 / Inventarios
          </span>
          <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
            Kardex de Inventario Permanente
          </h1>
          <p className="text-xs text-slate-600 font-medium mt-1">
            Control analítico de existencias, flujo de costos y valorización periódica
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-xl shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Mayor General Sincronizado</span>
        </div>
      </div>

      {/* Selector de Producto & Conmutador de Método */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Selector de Producto */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                Laptop Pro 14" M3 Silicon
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                SKU: <span className="num-font text-slate-600">LAP-14-M3</span> · Cat. 1.1.05.02
              </div>
            </div>
          </div>

          {/* Toggle Segmentado PEPS / UEPS / Promedio */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto max-w-full">
            <button
              onClick={() => setMethod('PEPS')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                method === 'PEPS'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PEPS / FIFO
            </button>
            <button
              onClick={() => setMethod('UEPS')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                method === 'UEPS'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              UEPS / LIFO
            </button>
            <button
              onClick={() => setMethod('PROMEDIO')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                method === 'PROMEDIO'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Promedio Ponderado
            </button>
          </div>
        </div>

        {/* Nota explicativa del método */}
        <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-xs text-slate-600 flex items-center gap-2">
          <Info className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            Método seleccionado: <strong>{getMethodDescription()}</strong>
          </span>
        </div>
      </div>

      {/* 3 Tarjetas KPI Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Existencia Física */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex justify-between items-start">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Existencia Física
            </div>
            <div className="text-2xl font-bold text-slate-900 num-font mt-1">142 unidades</div>
            <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              <span>82 uds @ $850 · 60 uds @ $860</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 flex items-center justify-center">
            <PackageCheck className="w-4 h-4" />
          </div>
        </div>

        {/* Costo Unitario Vigente */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex justify-between items-start">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Costo Unitario Vigente
            </div>
            <div className="text-2xl font-bold text-slate-900 num-font mt-1">
              {formatMoney(845.00)} <span className="text-xs font-normal text-slate-400">costo capa</span>
            </div>
            <div className="text-xs text-slate-400 mt-2">
              Última compra adquirida a {formatMoney(860.00)}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 flex items-center justify-center">
            <Coins className="w-4 h-4" />
          </div>
        </div>

        {/* Valor Total Valuado */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex justify-between items-start">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Valor Total Valuado
            </div>
            <div className="text-2xl font-bold text-slate-900 num-font mt-1">
              {formatMoney(119990.00)}
            </div>
            <div className="text-xs text-emerald-700 mt-2 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Cuadre exacto con libro mayor</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Tabla Kardex Multi-columna */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[720px]">
            <thead>
              {/* Nivel 1: Grupos de Columnas */}
              <tr className="border-b border-slate-200/80 text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/70">
                <th colSpan={2} className="py-2.5 px-4 border-r border-slate-200/70">
                  Documento / Operación
                </th>
                <th colSpan={3} className="py-2.5 px-4 text-center border-r border-slate-200/70 bg-blue-50/30 text-blue-900">
                  Entradas (Compras)
                </th>
                <th colSpan={3} className="py-2.5 px-4 text-center border-r border-slate-200/70 bg-slate-100/40 text-slate-700">
                  Salidas (Costo Ventas)
                </th>
                <th colSpan={3} className="py-2.5 px-4 text-center bg-slate-50/50">
                  Saldos (Existencia)
                </th>
              </tr>

              {/* Nivel 2: Columnas de Datos */}
              <tr className="border-b border-slate-200/70 text-[11px] font-medium text-slate-500 bg-slate-50/30">
                <th className="py-2.5 px-4 w-20">Fecha</th>
                <th className="py-2.5 px-4 border-r border-slate-200/70">Detalle / Referencia</th>

                <th className="py-2.5 px-3 text-right bg-blue-50/15">Cant</th>
                <th className="py-2.5 px-3 text-right bg-blue-50/15">C. Unit</th>
                <th className="py-2.5 px-4 text-right border-r border-slate-200/70 bg-blue-50/15">Total</th>

                <th className="py-2.5 px-3 text-right bg-slate-50/40">Cant</th>
                <th className="py-2.5 px-3 text-right bg-slate-50/40">C. Unit</th>
                <th className="py-2.5 px-4 text-right border-r border-slate-200/70 bg-slate-50/40">Total</th>

                <th className="py-2.5 px-3 text-right">Cant</th>
                <th className="py-2.5 px-3 text-right">C. Unit</th>
                <th className="py-2.5 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {KARDEX_ITEMS.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 num-font text-slate-500">{item.date}</td>
                  <td className="py-3 px-4 border-r border-slate-200/70">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{item.detail}</span>
                      {item.referenceType && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 border border-slate-200/60 font-mono">
                          {item.referenceType} {item.referenceDoc}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Entradas */}
                  <td className="py-3 px-3 text-right num-font bg-blue-50/10 text-slate-700">
                    {item.entryQty ?? '—'}
                  </td>
                  <td className="py-3 px-3 text-right num-font bg-blue-50/10 text-slate-700">
                    {item.entryUnitCost ? formatMoney(item.entryUnitCost) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right num-font font-semibold text-slate-900 border-r border-slate-200/70 bg-blue-50/10">
                    {item.entryTotal ? formatMoney(item.entryTotal) : '—'}
                  </td>

                  {/* Salidas */}
                  <td className="py-3 px-3 text-right num-font bg-slate-50/30 text-slate-700">
                    {item.exitQty ?? '—'}
                  </td>
                  <td className="py-3 px-3 text-right num-font bg-slate-50/30 text-slate-700">
                    {item.exitUnitCost ? formatMoney(item.exitUnitCost) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right num-font font-semibold text-slate-900 border-r border-slate-200/70 bg-slate-50/30">
                    {item.exitTotal ? formatMoney(item.exitTotal) : '—'}
                  </td>

                  {/* Saldos */}
                  <td className="py-3 px-3 text-right num-font font-medium text-slate-800">
                    {item.balanceQty}
                  </td>
                  <td className="py-3 px-3 text-right num-font text-slate-500">
                    {item.balanceUnitCost ? formatMoney(item.balanceUnitCost) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right num-font font-bold text-slate-900">
                    {formatMoney(item.balanceTotal)}
                  </td>
                </tr>
              ))}

              {/* Fila de Totales del Período */}
              <tr className="bg-slate-50 font-semibold border-t-2 border-slate-200">
                <td colSpan={2} className="py-3 px-4 uppercase text-[11px] text-slate-600 border-r border-slate-200/70">
                  Totales del Período
                </td>
                <td className="py-3 px-3 text-right num-font text-slate-900">160</td>
                <td className="py-3 px-3 text-right num-font text-slate-400">—</td>
                <td className="py-3 px-4 text-right num-font text-slate-900 border-r border-slate-200/70">
                  {formatMoney(136600.00)}
                </td>

                <td className="py-3 px-3 text-right num-font text-slate-900">98</td>
                <td className="py-3 px-3 text-right num-font text-slate-400">—</td>
                <td className="py-3 px-4 text-right num-font text-slate-900 border-r border-slate-200/70">
                  {formatMoney(80960.00)}
                </td>

                <td className="py-3 px-3 text-right num-font font-bold text-slate-900">142</td>
                <td className="py-3 px-3 text-right num-font text-slate-400">—</td>
                <td className="py-3 px-4 text-right num-font font-bold text-slate-900">
                  {formatMoney(119990.00)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Barra de Conciliación Inferior */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Valuación conciliada con Cuenta 1.1.05 «Inventario de Mercancías» ·{' '}
              <strong className="text-slate-800">80 saldo inicial + 160 entradas - 98 salidas = 142 saldo final</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-2xs transition-colors">
              <Filter className="w-3.5 h-3.5" />
              <span>Filtrar</span>
            </button>
            <button className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors">
              <FileDown className="w-3.5 h-3.5" />
              <span>Exportar Kardex (PDF / CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Caja Didáctica de Inflación */}
      <DidacticBox
        title="Nota Didáctica: Comportamiento en Inflación"
        description="Bajo el método PEPS (FIFO), el inventario final queda valuado a los costos de adquisición más recientes (mayor valor en balance), generando un menor Costo de Ventas y consecuentemente una mayor utilidad neta contable."
        linkText="Comparativa NIIF"
      />
    </div>
  );
};
