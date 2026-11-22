import React, { useState } from 'react';
import { Currency } from '../types';
import { BALANZA_ITEMS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  FileSpreadsheet,
  FileDown,
  Calendar,
  CheckCircle2
} from 'lucide-react';

interface ReportesViewProps {
  currency: Currency;
}

export const ReportesView: React.FC<ReportesViewProps> = ({ currency }) => {
  const [activeReport, setActiveReport] = useState<'diario' | 'mayor' | 'balanza'>('balanza');
  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number) => {
    if (val === 0) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const totalMovDebe = 234360.00;
  const totalMovHaber = 234360.00;
  const totalSaldoDeudor = 160410.00;
  const totalSaldoAcreedor = 160410.00;

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs superiores de Reportes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-fit border border-slate-200 overflow-x-auto">
          <button
            onClick={() => setActiveReport('diario')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeReport === 'diario'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Libro Diario
          </button>
          <button
            onClick={() => setActiveReport('mayor')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeReport === 'mayor'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Libro Mayor
          </button>
          <button
            onClick={() => setActiveReport('balanza')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeReport === 'balanza'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Balanza de Comprobación
          </button>
        </div>

        {/* Acciones de exportación */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Período: Enero — Diciembre 2024</span>
          </div>
          <button className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors whitespace-nowrap">
            <FileDown className="w-3.5 h-3.5" />
            <span>Exportar PDF</span>
          </button>
          <button className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors whitespace-nowrap">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Exportar Excel</span>
          </button>
        </div>
      </div>

      {/* Cabecera Principal */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
            Estados Financieros y Reportes Legales · Balance de Comprobación
          </span>
          <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
            Reportes Contables
          </h1>
          <p className="text-xs text-slate-600 font-medium mt-1">
            Balanza de Comprobación y verificación de sumas y saldos para el cierre contable del ejercicio.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-xl shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Balanza Cuadrada (Diferencia: $0.00)</span>
        </div>
      </div>

      {/* 3 Tarjetas KPI Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Total Movimientos Debe
            </div>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider bg-slate-100 text-slate-600">
              CARGOS
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 num-font mt-1">
            {formatMoney(totalMovDebe)}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Total Movimientos Haber
            </div>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider bg-slate-100 text-slate-600">
              ABONOS
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 num-font mt-1">
            {formatMoney(totalMovHaber)}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Estado de Cuadre Contable
          </div>
          <div className="text-base font-bold text-emerald-700 mt-2 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Sumas Iguales Verificadas</span>
          </div>
        </div>
      </div>

      {/* Tabla de Balanza de Comprobación */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[650px]">
            <thead>
              {/* Header Nivel 1 */}
              <tr className="border-b border-slate-200/80 text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/70">
                <th colSpan={2} className="py-2.5 px-4 border-r border-slate-200/70">
                  Cuenta Contable
                </th>
                <th colSpan={2} className="py-2.5 px-4 text-center border-r border-slate-200/70 bg-slate-100/30">
                  Movimientos Acumulados
                </th>
                <th colSpan={2} className="py-2.5 px-4 text-center bg-blue-50/20 text-blue-900">
                  Saldos al Cierre
                </th>
              </tr>

              {/* Header Nivel 2 */}
              <tr className="border-b border-slate-200/70 text-[11px] font-semibold text-slate-500 bg-slate-50/30">
                <th className="py-2.5 px-4 w-32">Código</th>
                <th className="py-2.5 px-4 border-r border-slate-200/70">Descripción</th>
                <th className="py-2.5 px-4 text-right">Debe</th>
                <th className="py-2.5 px-4 text-right border-r border-slate-200/70">Haber</th>
                <th className="py-2.5 px-4 text-right">Deudor</th>
                <th className="py-2.5 px-4 text-right">Acreedor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BALANZA_ITEMS.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 num-font font-medium text-slate-700">
                    {item.code}
                  </td>
                  <td className="py-3 px-4 border-r border-slate-200/70">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{item.description}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                        item.isReguladora
                          ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                          : 'bg-slate-100 text-slate-600 border border-slate-200/50'
                      }`}>
                        {item.categoryBadge}
                      </span>
                    </div>
                  </td>

                  {/* Movimientos Debe / Haber */}
                  <td className="py-3 px-4 text-right num-font text-slate-800">
                    {formatMoney(item.debe)}
                  </td>
                  <td className="py-3 px-4 text-right num-font text-slate-800 border-r border-slate-200/70">
                    {formatMoney(item.haber)}
                  </td>

                  {/* Saldos Deudor / Acreedor */}
                  <td className="py-3 px-4 text-right num-font font-medium text-slate-900">
                    {formatMoney(item.saldoDeudor)}
                  </td>
                  <td className="py-3 px-4 text-right num-font font-medium text-slate-900">
                    {formatMoney(item.saldoAcreedor)}
                  </td>
                </tr>
              ))}

              {/* Fila Totales de Control */}
              <tr className="bg-slate-50 font-bold border-t-2 border-slate-200 text-xs">
                <td className="py-3.5 px-4 uppercase text-[11px] text-slate-700">
                  Totales de Control y Cuadre
                </td>
                <td className="py-3.5 px-4 border-r border-slate-200/70">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Cuadre Exacto</span>
                  </span>
                </td>

                <td className="py-3.5 px-4 text-right num-font text-slate-900">
                  {formatMoney(totalMovDebe)}
                </td>
                <td className="py-3.5 px-4 text-right num-font text-slate-900 border-r border-slate-200/70">
                  {formatMoney(totalMovHaber)}
                </td>

                <td className="py-3.5 px-4 text-right num-font text-slate-900">
                  {formatMoney(totalSaldoDeudor)}
                </td>
                <td className="py-3.5 px-4 text-right num-font text-slate-900">
                  {formatMoney(totalSaldoAcreedor)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <DidacticBox
        title="Principio de Partida Doble en la Balanza de Comprobación"
        description="La igualdad matemática fundamental ∑ Debe = ∑ Haber certifica que todos los asientos contables fueron registrados manteniendo el balance aritmético de la partida doble. Asimismo, la paridad exacta entre la sumatoria de Saldos Deudores y Saldos Acreedores confirma que el proceso de mayorización es íntegro y libre de errores numéricos, validando el sistema contable para proceder formalmente al cierre del ejercicio y emisión de Estados Financieros definitivos."
      />
    </div>
  );
};
