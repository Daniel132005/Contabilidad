import React, { useState, useEffect } from 'react';
import { Currency } from '../types';
import { api } from '../services/api';
import { FIXED_ASSETS, BANK_RECONCILIATION_ROWS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  Calendar,
  CheckCircle2,
  Wallet,
  Landmark,
  BookMarked,
  Loader2
} from 'lucide-react';

interface ActivosFijosViewProps {
  currency: Currency;
}

export const ActivosFijosView: React.FC<ActivosFijosViewProps> = ({ currency }) => {
  const [subTab, setSubTab] = useState<'depreciacion' | 'conciliacion'>('depreciacion');
  const [assets, setAssets] = useState<any[]>(FIXED_ASSETS);
  const [cajaChica, setCajaChica] = useState<any>(null);
  const [bankItems, setBankItems] = useState<any[]>(BANK_RECONCILIATION_ROWS);
  const [, setLoading] = useState(true);
  const [depreciating, setDepreciating] = useState(false);
  const [depreciateMsg, setDepreciateMsg] = useState<string | null>(null);

  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number | undefined | null) => {
    if (val === undefined || val === null) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [assetsData, boxData, bankData] = await Promise.all([
        api.activosFijos.getAll().catch(() => FIXED_ASSETS),
        api.tesoreria.getCajaChica().catch(() => null),
        api.tesoreria.getConciliacion().catch(() => BANK_RECONCILIATION_ROWS)
      ]);

      if (Array.isArray(assetsData)) setAssets(assetsData);
      if (boxData) setCajaChica(boxData);
      if (bankData) {
        const rows = Array.isArray(bankData) ? bankData : (bankData.items || []);
        if (rows.length > 0) setBankItems(rows);
      }
    } catch (err) {
      console.warn('Error al cargar datos de activos y tesorería:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDepreciate = async () => {
    try {
      setDepreciating(true);
      setDepreciateMsg(null);
      const res = await api.activosFijos.depreciarPeriodo();
      setDepreciateMsg(`¡Depreciación calculada! Asiento #${res.journal_entry_number} generado automáticamente en el Libro Diario.`);
      await loadData();
      setTimeout(() => setDepreciateMsg(null), 5000);
    } catch (err: any) {
      setDepreciateMsg(err.response?.data?.detail || 'Error al ejecutar la depreciación mensual.');
    } finally {
      setDepreciating(false);
    }
  };

  const handleToggleReconcile = async (itemId: number, currentStatus: boolean) => {
    try {
      await api.tesoreria.reconcileItem(itemId, !currentStatus);
      setBankItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, is_matched: !currentStatus } : item))
      );
    } catch (err) {
      console.warn('Error al conciliar partida:', err);
    }
  };

  const totalCosto = assets.reduce((acc, a) => acc + (a.acquisition_cost ?? a.acquisitionCost ?? 0), 0);
  const totalDepMensual = assets.reduce((acc, a) => acc + (a.monthly_depreciation ?? a.monthlyDepreciation ?? 0), 0);
  const totalDepAcum = assets.reduce((acc, a) => acc + (a.accrued_depreciation ?? a.accruedDepreciation ?? 0), 0);
  const totalVNL = totalCosto - totalDepAcum;

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Sub-tabs Superiores */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-[#EDE6D8] p-1 rounded-xl w-full sm:w-fit border border-[#DFD5C3]">
          <button
            onClick={() => setSubTab('depreciacion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
              subTab === 'depreciacion'
                ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
                : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
            }`}
          >
            Activos Fijos & Depreciación (NIC 16)
          </button>
          <button
            onClick={() => setSubTab('conciliacion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
              subTab === 'conciliacion'
                ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
                : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
            }`}
          >
            Conciliación Bancaria & Caja Chica
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#5C626A] font-medium">
          <Calendar className="w-3.5 h-3.5 text-[#8C4A27]" />
          <span>Período Operativo Activo</span>
        </div>
      </div>

      {subTab === 'depreciacion' ? (
        /* VISTA 1: DEPRECIACIÓN DE ACTIVOS FIJOS (NIC 16) */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Propiedades, Planta y Equipo · NIC 16
              </span>
              <h1 className="text-xl sm:text-2xl font-brand font-bold text-slate-950 mt-0.5">
                Control de Activos Fijos y Depreciación
              </h1>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Método de línea recta con reconocimiento sistemático del desgaste
              </p>
            </div>

            <button
              onClick={handleDepreciate}
              disabled={depreciating}
              className="px-4 py-2 bg-[#1F5E4B] hover:bg-[#184B3C] disabled:bg-[#DCD2C2] text-[#FAF7F2] rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs border border-[#184B3C]/30 transition-all cursor-pointer"
            >
              {depreciating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Depreciando y Asentando...</span>
                </>
              ) : (
                <>
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>Generar Asiento Mensual de Depreciación</span>
                </>
              )}
            </button>
          </div>

          {depreciateMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{depreciateMsg}</span>
            </div>
          )}

          {/* Tarjetas KPI de Activos */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Costo Histórico Total
              </span>
              <div className="text-xl font-bold font-mono text-slate-900 mt-1">
                {formatMoney(totalCosto)}
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Depreciación Mensual (Gasto)
              </span>
              <div className="text-xl font-bold font-mono text-amber-700 mt-1">
                {formatMoney(totalDepMensual)}
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Depreciación Acumulada
              </span>
              <div className="text-xl font-bold font-mono text-rose-700 mt-1">
                {formatMoney(totalDepAcum)}
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Valor Neto en Libros (VNL)
              </span>
              <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                {formatMoney(totalVNL)}
              </div>
            </div>
          </div>

          {/* Tabla de Activos Fijos */}
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2D9C8] bg-[#F2ECE1]/60 text-[#5C626A] font-bold text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Bien / Descripción</th>
                    <th className="py-3 px-4 w-28">Código Cta.</th>
                    <th className="py-3 px-4 w-28 text-right">Costo Histórico</th>
                    <th className="py-3 px-4 w-24 text-center">Vida Útil</th>
                    <th className="py-3 px-4 w-28 text-right">Deprec. Mensual</th>
                    <th className="py-3 px-4 w-28 text-right">Deprec. Acum.</th>
                    <th className="py-3 px-4 w-28 text-right">Valor Neto (VNL)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assets.map((a: any) => {
                    const cost = a.acquisition_cost ?? a.acquisitionCost ?? 0;
                    const depAc = a.accrued_depreciation ?? a.accruedDepreciation ?? 0;
                    const depMen = a.monthly_depreciation ?? a.monthlyDepreciation ?? 0;
                    const vnl = cost - depAc;
                    const consMonths = a.consumed_months ?? a.consumedMonths ?? 0;
                    const totMonths = a.total_months ?? a.totalMonths ?? 60;

                    return (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{a.name}</div>
                          <div className="text-[11px] text-slate-500">{a.specification}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{a.account_code || a.accountCode}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                          {formatMoney(cost)}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-slate-700">
                          {consMonths} / {totMonths} m
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-amber-700 font-medium">
                          {formatMoney(depMen)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-rose-700 font-semibold">
                          {formatMoney(depAc)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                          {formatMoney(vnl)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <DidacticBox
            title="Normativa Didáctica NIC 16: Depreciación Lineal"
            tag="Invariante de Valor"
            description="La depreciación en línea recta distribuye uniformemente el costo del bien a lo largo de su vida útil estimada. Cada generación de depreciación debita la cuenta de resultado Gasto de Depreciación (5.2) y acredita la cuenta complementaria reguladora Depreciación Acumulada (1.2.01.02/04), restando en el Balance General."
          />
        </div>
      ) : (
        /* VISTA 2: TESORERÍA, CONCILIACIÓN BANCARIA Y CAJA CHICA */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Tesorería · Control de Disponibilidades
              </span>
              <h1 className="text-xl sm:text-2xl font-brand font-bold text-slate-950 mt-0.5">
                Conciliación Bancaria y Caja Chica
              </h1>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Cuadre de extracto bancario con libro mayor y arqueo de fondo fijo
              </p>
            </div>
          </div>

          {/* Tarjetas de Tesorería */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-slate-600 mb-1">
                <Wallet className="w-4 h-4 text-[#8C4A27]" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Fondo Fijo Caja Chica</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-950">
                {formatMoney(cajaChica?.assigned_fund ?? 500.00)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                <span>Efectivo: {formatMoney(cajaChica?.available_cash ?? 380.00)}</span>
                <span>Vales: {formatMoney(cajaChica?.custody_vouchers ?? 120.00)}</span>
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-slate-600 mb-1">
                <Landmark className="w-4 h-4 text-emerald-600" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Partidas Bancarias</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-700">
                {bankItems.filter((i) => i.is_matched).length} / {bankItems.length} Conciliadas
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                {bankItems.filter((i) => !i.is_matched).length} partidas pendientes en tránsito
              </span>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Estado de Conciliación
              </span>
              <div className="text-xl font-bold font-mono text-slate-900">
                {bankItems.every((i) => i.is_matched) ? '100% Cuadrado' : 'Partidas en Revisión'}
              </div>
              <span className="text-[11px] text-emerald-700 font-medium mt-1 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Sincronización bancaria activa
              </span>
            </div>
          </div>

          {/* Tabla de Conciliación Bancaria */}
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E2D9C8] bg-[#F2ECE1]/60 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">
                Extracto Bancario vs Libro Mayor (Banco Mercantil - Cta Cte)
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">
                Marca la casilla para conciliar cada movimiento
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-4 w-12 text-center">Match</th>
                    <th className="py-2.5 px-4 w-28">Fecha</th>
                    <th className="py-2.5 px-4">Concepto / Partida</th>
                    <th className="py-2.5 px-4 w-32 text-right">Monto</th>
                    <th className="py-2.5 px-4 w-32 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bankItems.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={item.is_matched}
                          onChange={() => handleToggleReconcile(item.id, item.is_matched)}
                          className="rounded text-emerald-600 focus:ring-0 cursor-pointer w-4 h-4"
                        />
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-600">{item.date}</td>
                      <td className="py-2.5 px-4 font-medium text-slate-800">{item.bank_concept || item.concept}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatMoney(item.bank_amount ?? item.amount)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {item.is_matched ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Conciliado
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            En Tránsito
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
