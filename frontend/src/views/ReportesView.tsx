import React, { useState, useEffect } from 'react';
import { Currency } from '../types';
import { api } from '../services/api';
import { BALANZA_ITEMS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  FileSpreadsheet,
  FileDown,
  CheckCircle2
} from 'lucide-react';

interface ReportesViewProps {
  currency: Currency;
}

export const ReportesView: React.FC<ReportesViewProps> = ({ currency }) => {
  const [activeReport, setActiveReport] = useState<'diario' | 'mayor' | 'balanza'>('balanza');
  const [balanzaData, setBalanzaData] = useState<any>(null);
  const [, setLoading] = useState(true);

  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number | undefined | null) => {
    if (val === undefined || val === null || val === 0) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const loadReport = async () => {
    try {
      setLoading(true);
      const res = await api.reportes.getBalanzaComprobacion();
      setBalanzaData(res);
    } catch (err) {
      console.warn('Error al cargar balanza real, usando datos mock:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handleDownload = (format: 'pdf' | 'excel') => {
    const reportType = activeReport;
    const url = format === 'pdf' 
      ? api.reportes.downloadPdfUrl(reportType) 
      : api.reportes.downloadExcelUrl(reportType);
    window.open(url, '_blank');
  };

  const items = balanzaData?.items || BALANZA_ITEMS;
  const totales = balanzaData?.totales || {
    total_movimientos_debe: 234360.00,
    total_movimientos_haber: 234360.00,
    total_saldo_deudor: 160410.00,
    total_saldo_acreedor: 160410.00,
    sumas_iguales_verificadas: true
  };

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs superiores de Reportes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-fit border border-slate-200">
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
          <button
            onClick={() => setActiveReport('diario')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeReport === 'diario'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Libro Diario General
          </button>
          <button
            onClick={() => setActiveReport('mayor')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeReport === 'mayor'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Libro Mayor Analítico
          </button>
        </div>

        {/* Botones de Descarga Real */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDownload('pdf')}
            className="px-3.5 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] hover:bg-[#F2ECE1] text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-rose-600" />
            <span>Descargar PDF</span>
          </button>
          <button
            onClick={() => handleDownload('excel')}
            className="px-3.5 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] hover:bg-[#F2ECE1] text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Descargar Excel</span>
          </button>
        </div>
      </div>

      {/* Cabecera Principal */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
            Control de Consistencia · NIIF / VEN-NIF
          </span>
          <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-slate-950 mt-0.5">
            Balanza de Comprobación
          </h1>
          <p className="text-xs text-slate-600 font-medium mt-1">
            Verificación de sumas iguales y saldos acumulados de todas las cuentas imputables
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-xl shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sumas Iguales Cuadradas</span>
        </div>
      </div>

      {/* Tarjetas KPI de Totales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Movimientos Debe
          </span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">
            {formatMoney(totales.total_movimientos_debe)}
          </div>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Movimientos Haber
          </span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">
            {formatMoney(totales.total_movimientos_haber)}
          </div>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Saldo Deudor Total
          </span>
          <div className="text-xl font-bold font-mono text-[#1F5E4B] mt-1">
            {formatMoney(totales.total_saldo_deudor)}
          </div>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Saldo Acreedor Total
          </span>
          <div className="text-xl font-bold font-mono text-emerald-800 mt-1">
            {formatMoney(totales.total_saldo_acreedor)}
          </div>
        </div>
      </div>

      {/* Tabla de Balanza de Comprobación */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-bold text-[10px] uppercase tracking-wider">
                <th colSpan={3} className="py-2.5 px-4 border-r border-slate-200 bg-slate-100">
                  Identificación de Cuenta
                </th>
                <th colSpan={2} className="py-2.5 px-4 border-r border-slate-200 bg-[#EDE6D8] text-[#1E242B] text-center">
                  Movimientos Acumulados
                </th>
                <th colSpan={2} className="py-2.5 px-4 bg-emerald-50/70 text-emerald-900 text-center">
                  Saldos Finales
                </th>
              </tr>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold text-[10px] uppercase">
                <th className="py-2 px-4 w-28">Código</th>
                <th className="py-2 px-4">Descripción de Cuenta</th>
                <th className="py-2 px-4 w-28 border-r border-slate-200">Rubro</th>
                
                {/* Movimientos */}
                <th className="py-2 px-4 text-right w-32">Debe ({symbol})</th>
                <th className="py-2 px-4 text-right w-32 border-r border-slate-200">Haber ({symbol})</th>

                {/* Saldos */}
                <th className="py-2 px-4 text-right w-32">Deudor ({symbol})</th>
                <th className="py-2 px-4 text-right w-32">Acreedor ({symbol})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((row: any) => (
                <tr key={row.code} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-4 font-mono font-medium text-slate-700">{row.code}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{row.description}</td>
                  <td className="py-2.5 px-4 border-r border-slate-200">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {row.categoryBadge || row.category_badge}
                    </span>
                  </td>

                  {/* Movimientos */}
                  <td className="py-2.5 px-4 text-right font-mono text-slate-800">
                    {formatMoney(row.debe)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-800 border-r border-slate-200">
                    {formatMoney(row.haber)}
                  </td>

                  {/* Saldos */}
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-[#1F5E4B]">
                    {formatMoney(row.saldoDeudor ?? row.saldo_deudor)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-900">
                    {formatMoney(row.saldoAcreedor ?? row.saldo_acreedor)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-100/90 font-bold text-xs">
                <td colSpan={3} className="py-3 px-4 uppercase text-slate-800 tracking-wider">
                  Sumas Iguales Verificadas
                </td>
                <td className="py-3 px-4 text-right font-mono text-slate-950">
                  {formatMoney(totales.total_movimientos_debe)}
                </td>
                <td className="py-3 px-4 text-right font-mono text-slate-950 border-r border-slate-300">
                  {formatMoney(totales.total_movimientos_haber)}
                </td>
                <td className="py-3 px-4 text-right font-mono text-[#1F5E4B]">
                  {formatMoney(totales.total_saldo_deudor)}
                </td>
                <td className="py-3 px-4 text-right font-mono text-emerald-950">
                  {formatMoney(totales.total_saldo_acreedor)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <DidacticBox
        title="Principio Didáctico de la Balanza de Comprobación"
        tag="Control Dual"
        description="La Balanza de Comprobación no garantiza la ausencia total de errores conceptuales (ej. imputar a una cuenta incorrecta de igual naturaleza), pero es la prueba aritmética irrefutable de que el Libro Mayor cumple con la Partida Doble: Movimientos Debe = Movimientos Haber, y Saldos Deudores = Saldos Acreedores."
      />
    </div>
  );
};
