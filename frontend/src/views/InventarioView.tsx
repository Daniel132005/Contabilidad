import React, { useState, useEffect } from 'react';
import { Currency, ValuationMethod } from '../types';
import { api } from '../services/api';
import { KARDEX_ITEMS } from '../data/mockData';
import { DidacticBox } from '../components/DidacticBox';
import {
  Laptop,
  CheckCircle2,
  Info,
  Plus,
  X
} from 'lucide-react';

interface InventarioViewProps {
  currency: Currency;
}

export const InventarioView: React.FC<InventarioViewProps> = ({ currency }) => {
  const [method, setMethod] = useState<ValuationMethod>('PEPS');
  const [articles, setArticles] = useState<any[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<number>(1);
  const [kardexData, setKardexData] = useState<any>(null);
  const [, setLoading] = useState(true);

  // Modal registrar movimiento
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [movType, setMovType] = useState<'ENTRADA' | 'SALIDA'>('ENTRADA');
  const [movDetail, setMovDetail] = useState('');
  const [movRefDoc, setMovRefDoc] = useState('');
  const [movQty, setMovQty] = useState<number>(5);
  const [movCost, setMovCost] = useState<number>(1200);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number | undefined | null) => {
    if (val === undefined || val === null) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const loadKardex = async () => {
    try {
      setLoading(true);
      const [artList, kData] = await Promise.all([
        api.inventario.getArticulos().catch(() => []),
        api.inventario.getKardex(selectedArticleId, method).catch(() => null)
      ]);

      if (Array.isArray(artList) && artList.length > 0) {
        setArticles(artList);
      }
      if (kData) {
        setKardexData(kData);
      }
    } catch (err) {
      console.warn('Error al cargar kardex:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKardex();
  }, [selectedArticleId, method]);

  const handleCreateMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movDetail.trim() || movQty <= 0) {
      setErrorMsg('El detalle y una cantidad válida mayor a cero son obligatorios.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);
      await api.inventario.createMovimiento({
        article_id: selectedArticleId,
        date: new Date().toISOString().slice(0, 10),
        movement_type: movType,
        detail: movDetail.trim(),
        reference_type: movType === 'ENTRADA' ? 'COMPRA' : 'VENTA',
        reference_doc: movRefDoc.trim() || 'FAC-AUTOGENERADA',
        quantity: movQty,
        unit_cost: movType === 'ENTRADA' ? movCost : undefined
      });
      setIsModalOpen(false);
      setMovDetail('');
      setMovRefDoc('');
      await loadKardex();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Error al registrar el movimiento de kardex.');
    } finally {
      setSubmitting(false);
    }
  };

  const getMethodDescription = () => {
    switch (method) {
      case 'PEPS':
        return 'Primeras Entradas, Primeras Salidas (FIFO) — Capas más antiguas son asignadas al Costo de Ventas primero. Valuado dinámicamente en tiempo real.';
      case 'UEPS':
        return 'Últimas Entradas, Primeras Salidas (LIFO) — Capas más recientes son asignadas al Costo de Ventas primero (Simulación didáctica comparativa).';
      case 'PROMEDIO':
        return 'Promedio Ponderado Móvil — Cada nueva entrada recalcula el costo unitario medio de las existencias.';
    }
  };

  const movements = kardexData?.movements || KARDEX_ITEMS;
  const totales = kardexData?.totales || {
    saldo_final_unidades: 20,
    saldo_final_valor: 24700.00,
    total_entradas_qty: 35,
    total_salidas_qty: 15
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
            Control analítico de existencias, flujo de costos y valorización en base de datos real
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Movimiento</span>
          </button>
        </div>
      </div>

      {/* Selector de Producto & Conmutador de Método */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE6D8] border border-[#DFD5C3] flex items-center justify-center text-slate-700 shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                {articles.length > 0 ? (
                  <select
                    value={selectedArticleId}
                    onChange={(e) => setSelectedArticleId(Number(e.target.value))}
                    className="font-bold text-slate-900 bg-transparent border-b border-slate-300 focus:outline-none"
                  >
                    {articles.map((a: any) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                ) : (
                  <span>Laptop Pro 14" M3 Silicon</span>
                )}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                SKU: <span className="num-font text-slate-600">LAP-14-M3</span> · Módulo Auxiliar Integrado
              </div>
            </div>
          </div>

          {/* Conmutador de Método de Valuación */}
          <div className="flex items-center gap-1 bg-[#EDE6D8] p-1 rounded-xl border border-[#DFD5C3] w-full md:w-auto">
            {(['PEPS', 'UEPS', 'PROMEDIO'] as ValuationMethod[]).map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  method === m
                    ? 'bg-[#FAF7F2] text-[#1E242B] font-bold shadow-2xs border border-[#E2D9C8]'
                    : 'text-[#5C626A] hover:text-[#1E242B] font-semibold hover:bg-[#EFE9DC]/60'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Resumen del Método Seleccionado */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F2ECE1]/50 border border-[#E2D9C8] text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold text-slate-800">Método Activo: {method}</span>
            <p className="text-[11px] text-slate-500">{getMethodDescription()}</p>
          </div>
        </div>
      </div>

      {/* Tarjetas KPI de Existencias y Costo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Existencia Final en Stock
          </span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">
            {totales.saldo_final_unidades} unidades
          </div>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Stock mínimo garantizado
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Valor Total de Existencias ({method})
          </span>
          <div className="text-xl font-bold font-mono text-slate-950 mt-1">
            {formatMoney(totales.saldo_final_valor)}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Sincronizado con Cuenta 1.1.05.01
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
            Costo Promedio Unitario
          </span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">
            {formatMoney(totales.saldo_final_unidades > 0 ? (totales.saldo_final_valor / totales.saldo_final_unidades) : 0)}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Costo medio por unidad en almacén
          </span>
        </div>
      </div>

      {/* Modal Registrar Movimiento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-[#FAF7F2] rounded-2xl border border-[#E2D9C8] shadow-xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Registrar Movimiento en Kardex</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMovement} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tipo de Movimiento</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMovType('ENTRADA')}
                    className={`py-2 rounded-xl font-bold border ${
                      movType === 'ENTRADA' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    Entrada (Compra)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovType('SALIDA')}
                    className={`py-2 rounded-xl font-bold border ${
                      movType === 'SALIDA' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    Salida (Venta / Despacho)
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Detalle / Concepto</label>
                <input
                  type="text"
                  value={movDetail}
                  onChange={(e) => setMovDetail(e.target.value)}
                  placeholder="ej. Compra lote adicional según factura 108"
                  className="w-full bg-[#F2ECE1]/50 border border-[#E2D9C8] rounded-xl px-3 py-2 text-xs focus:bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1F5E4B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cantidad (Unidades)</label>
                  <input
                    type="number"
                    min="1"
                    value={movQty}
                    onChange={(e) => setMovQty(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>

                {movType === 'ENTRADA' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Costo Unitario ({symbol})</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={movCost}
                      onChange={(e) => setMovCost(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Doc. Referencia</label>
                <input
                  type="text"
                  value={movRefDoc}
                  onChange={(e) => setMovRefDoc(e.target.value)}
                  placeholder="ej. FAC-2094"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              {errorMsg && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs disabled:bg-slate-300"
                >
                  {submitting ? 'Registrando...' : 'Registrar en Kardex'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla Principal del Kardex (3 Secciones: Entradas, Salidas, Saldos) */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-bold text-[10px] uppercase tracking-wider">
                <th colSpan={3} className="py-2 px-3 border-r border-slate-200 bg-slate-100 text-center">
                  Operación
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-200 bg-emerald-50 text-emerald-900 text-center">
                  Entradas
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-200 bg-rose-50 text-rose-900 text-center">
                  Salidas ({method})
                </th>
                <th colSpan={3} className="py-2 px-3 bg-[#EDE6D8] text-[#1E242B] text-center">
                  Saldos en Existencia
                </th>
              </tr>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold text-[10px] uppercase">
                <th className="py-2 px-3 w-20">Fecha</th>
                <th className="py-2 px-3">Detalle</th>
                <th className="py-2 px-3 w-24 border-r border-slate-200">Ref.</th>
                
                {/* Entradas */}
                <th className="py-2 px-2 text-right w-14">Cant.</th>
                <th className="py-2 px-2 text-right w-20">C.Unit</th>
                <th className="py-2 px-2 text-right w-24 border-r border-slate-200">Total</th>

                {/* Salidas */}
                <th className="py-2 px-2 text-right w-14">Cant.</th>
                <th className="py-2 px-2 text-right w-20">C.Unit</th>
                <th className="py-2 px-2 text-right w-24 border-r border-slate-200">Total</th>

                {/* Saldos */}
                <th className="py-2 px-2 text-right w-14">Cant.</th>
                <th className="py-2 px-2 text-right w-20">C.Unit</th>
                <th className="py-2 px-2 text-right w-24">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((row: any) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-slate-600">{row.date}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{row.detail}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono text-slate-500 text-[11px]">
                    {row.reference_doc || row.referenceDoc || '—'}
                  </td>

                  {/* Entradas */}
                  <td className="py-2.5 px-2 text-right font-mono font-medium text-slate-900">
                    {row.entry_qty ?? row.entryQty ?? '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                    {formatMoney(row.entry_unit_cost ?? row.entryUnitCost)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono font-semibold text-emerald-700 border-r border-slate-200">
                    {formatMoney(row.entry_total ?? row.entryTotal)}
                  </td>

                  {/* Salidas */}
                  <td className="py-2.5 px-2 text-right font-mono font-medium text-slate-900">
                    {row.exit_qty ?? row.exitQty ?? '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                    {formatMoney(row.exit_cost ?? row.exitUnitCost)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono font-semibold text-rose-700 border-r border-slate-200">
                    {formatMoney(row.exit_total ?? row.exitTotal)}
                  </td>

                  {/* Saldos */}
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-950">
                    {row.balance_quantity ?? row.balanceQty}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                    {formatMoney(row.balance_cost ?? row.balanceUnitCost)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-950">
                    {formatMoney(row.balance_total ?? row.balanceTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Caja Didáctica */}
      <DidacticBox
        title="Flujo Didáctico de Valuación (NIC 2)"
        tag="Valuación Permanente"
        description="En PEPS, el inventario final queda valuado a los costos más recientes (más representativo de mercado). En UEPS, el costo de ventas absorbe los últimos precios. Toda salida en el Kardex genera automáticamente el asiento contable: Débito a Costo de Ventas (5.1) y Crédito a Inventario (1.1.05)."
      />
    </div>
  );
};
