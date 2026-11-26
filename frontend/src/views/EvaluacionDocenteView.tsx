import React, { useState, useEffect } from 'react';
import { Currency } from '../types';
import { api } from '../services/api';
import { DidacticBox } from '../components/DidacticBox';
import {
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Scale,
  Award,
  Loader2,
  UserCheck,
  ChevronDown,
  Users
} from 'lucide-react';

interface EvaluacionDocenteViewProps {
  currency: Currency;
}

export const EvaluacionDocenteView: React.FC<EvaluacionDocenteViewProps> = ({ currency }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  const symbol = currency === 'USD' ? '$' : 'Bs.';
  const multiplier = currency === 'USD' ? 1 : 52.5;

  const formatMoney = (val: number | undefined | null) => {
    if (val === undefined || val === null) return '—';
    return `${symbol} ${(val * multiplier).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const fetchAuditoria = async (studentId?: number) => {
    try {
      setLoading(true);
      const targetId = studentId !== undefined ? studentId : (selectedStudentId || undefined);
      const res = await api.evaluacion.getAuditoria(targetId);
      setData(res);
      if (res?.estudiante_activo?.id) {
        setSelectedStudentId(res.estudiante_activo.id);
      }
    } catch (err) {
      console.warn('Error al consultar auditoría docente:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditoria();
  }, []);

  const indicadores = data?.resumen_indicadores || {
    partida_doble_pct: 100.0,
    balanza_cuadrada: true,
    kardex_valido_pct: 100.0,
    activos_depreciados_pct: 100.0,
    conciliacion_bancaria_pct: 100.0,
    coincidencia_modelo_pct: 100.0
  };

  const listaEstudiantes = data?.lista_estudiantes || [];
  const estudianteActivo = data?.estudiante_activo || {
    full_name: 'Daniel Castellano',
    ci: '30.719.731'
  };

  const rubrica = data?.rubrica || [];
  const comparativa = data?.comparativa_modelo || [];
  const notaFinal = data?.nota_final_20 ?? 20.0;
  const dictamen = data?.dictamen ?? 'SOBRESALIENTE (Cumplimiento Integral de Objetivos Académicos)';

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-6">
      {/* Cabecera del Panel Docente */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#5C626A] tracking-wider uppercase">
              Cátedra: Sistemas de Información I · USM
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0EA] text-[#8C4A27] border border-[#ECD4C7]">
              Auditoría Pedagógica Activa
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-brand font-bold tracking-wide text-[#1E242B] mt-0.5 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#1E242B]" />
            <span>Evaluación Docente y Rúbrica Automatizada</span>
          </h1>
          <p className="text-xs text-[#5C626A] font-medium mt-1">
            Auditoría algorítmica de partida doble, consistencia en auxiliares y contraste contra Solución Maestra
          </p>
        </div>

        <button
          onClick={() => fetchAuditoria()}
          disabled={loading}
          className="px-3.5 py-2 bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#DFD5C3] hover:border-[#B5AFA6] text-[#1E242B] rounded-xl text-xs font-bold flex items-center gap-2 shadow-2xs transition-all cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8C4A27]" />
          ) : (
            <RotateCcw className="w-3.5 h-3.5 text-[#8C4A27]" />
          )}
          <span>Reauditar Práctica</span>
        </button>
      </div>

      {/* SELECTOR DE ESTUDIANTE A AUDITAR */}
      <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-5 h-5 text-[#1F5E4B]" />
          <div>
            <span className="text-xs font-bold text-[#1E242B] block">
              Estudiante a Evaluar
            </span>
            <span className="text-[11px] text-[#5C626A]">
              Selecciona el alumno para auditar su práctica contable en tiempo real:
            </span>
          </div>
        </div>

        {/* Selector Desplegable Escalable de Estudiante */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-[#EDE6D8] text-[#5C626A] border border-[#DFD5C3]">
            <Users className="w-3.5 h-3.5 text-[#8C4A27]" />
            <span>{listaEstudiantes.length} {listaEstudiantes.length === 1 ? 'Alumno Registrado' : 'Alumnos Registrados'}</span>
          </span>

          <div className="relative flex-1 sm:w-80">
            <select
              value={selectedStudentId || ''}
              onChange={(e) => {
                const id = Number(e.target.value);
                setSelectedStudentId(id);
                fetchAuditoria(id);
              }}
              disabled={loading}
              className="w-full appearance-none bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#DFD5C3] hover:border-[#1F5E4B] focus:border-[#1F5E4B] focus:ring-2 focus:ring-[#1F5E4B]/20 text-[#1E242B] font-bold text-xs rounded-xl pl-9 pr-9 py-2.5 shadow-2xs transition-all cursor-pointer outline-none"
              title="Selecciona un estudiante para auditar su práctica"
            >
              {listaEstudiantes.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} · C.I. {s.ci}
                </option>
              ))}
            </select>
            <UserCheck className="w-4 h-4 text-[#1F5E4B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-4 h-4 text-[#5C626A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Tarjeta de Calificación Global Objetiva (Carbón cálido #1E242B sin tintes azulados) */}
      <div className="bg-[#1E242B] border border-[#3A4552] text-[#FAF7F2] rounded-3xl p-6 sm:p-8 shadow-[0_10px_35px_rgba(30,36,43,0.12)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#DFD5C3]">
                Calificación Objetiva Generada
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FAF0EA] text-[#8C4A27] border border-[#ECD4C7]">
                Estudiante: {estudianteActivo.full_name} ({estudianteActivo.ci})
              </span>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-5xl sm:text-6xl font-black font-sans tracking-tight text-[#FAF7F2] tabular-nums">
                {notaFinal.toFixed(1)}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-[#DFD5C3]/75 font-sans">/ 20 pts</span>
            </div>
            <p className="text-sm font-semibold text-[#34D399] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              <span>{dictamen}</span>
            </p>
          </div>

          {/* 5 Indicadores de Progreso Porcentual (Puntales de la Rúbrica de 20 pts) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 w-full lg:w-auto">
            <div className="bg-[#2B333D] rounded-2xl p-2.5 sm:p-3 border border-[#3A4552]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#DFD5C3]">
                <span>Partida Doble</span>
                <span className="text-[#34D399]">4 pts</span>
              </div>
              <span className="text-base sm:text-lg font-extrabold text-[#FAF7F2] font-mono mt-0.5 block">
                {indicadores.partida_doble_pct}%
              </span>
              <div className="w-full bg-[#14181D] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-[#1F5E4B] h-full rounded-full transition-all duration-500"
                  style={{ width: `${indicadores.partida_doble_pct}%` }}
                />
              </div>
            </div>

            <div className="bg-[#2B333D] rounded-2xl p-2.5 sm:p-3 border border-[#3A4552]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#DFD5C3]">
                <span>Balanza Mayor</span>
                <span className="text-[#34D399]">4 pts</span>
              </div>
              <span className="text-base sm:text-lg font-extrabold text-[#FAF7F2] font-mono mt-0.5 block">
                {indicadores.balanza_cuadrada ? '100%' : '50%'}
              </span>
              <div className="w-full bg-[#14181D] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-[#1F5E4B] h-full rounded-full transition-all duration-500"
                  style={{ width: indicadores.balanza_cuadrada ? '100%' : '50%' }}
                />
              </div>
            </div>

            <div className="bg-[#2B333D] rounded-2xl p-2.5 sm:p-3 border border-[#3A4552]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#DFD5C3]">
                <span>Kardex NIC 2</span>
                <span className="text-[#34D399]">4 pts</span>
              </div>
              <span className="text-base sm:text-lg font-extrabold text-[#FAF7F2] font-mono mt-0.5 block">
                {indicadores.kardex_valido_pct}%
              </span>
              <div className="w-full bg-[#14181D] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-[#1F5E4B] h-full rounded-full transition-all duration-500"
                  style={{ width: `${indicadores.kardex_valido_pct}%` }}
                />
              </div>
            </div>

            <div className="bg-[#2B333D] rounded-2xl p-2.5 sm:p-3 border border-[#3A4552]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#DFD5C3]">
                <span>Activos Fijos</span>
                <span className="text-[#34D399]">4 pts</span>
              </div>
              <span className="text-base sm:text-lg font-extrabold text-[#FAF7F2] font-mono mt-0.5 block">
                {indicadores.activos_depreciados_pct}%
              </span>
              <div className="w-full bg-[#14181D] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-[#1F5E4B] h-full rounded-full transition-all duration-500"
                  style={{ width: `${indicadores.activos_depreciados_pct}%` }}
                />
              </div>
            </div>

            <div className="bg-[#2B333D] rounded-2xl p-2.5 sm:p-3 border border-[#3A4552]">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-[#DFD5C3]">
                <span>Solución Maestra</span>
                <span className="text-[#34D399]">4 pts</span>
              </div>
              <span className="text-base sm:text-lg font-extrabold text-[#FAF7F2] font-mono mt-0.5 block">
                {indicadores.coincidencia_modelo_pct}%
              </span>
              <div className="w-full bg-[#14181D] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-[#1F5E4B] h-full rounded-full transition-all duration-500"
                  style={{ width: `${indicadores.coincidencia_modelo_pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN 1: RÚBRICA EVALUATIVA ESTRUCTURADA */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-slate-700" />
          <h2 className="text-base font-bold text-slate-900">
            Desglose de Rúbrica Automatizada (Ponderación sobre 20 puntos)
          </h2>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2D9C8] bg-[#F2ECE1]/60 text-[#5C626A] font-bold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Criterio Pedagógico Evaluado</th>
                  <th className="py-3 px-4 w-32 text-center">Ponderación</th>
                  <th className="py-3 px-4 w-32 text-center">Cumplimiento</th>
                  <th className="py-3 px-4 w-28 text-right">Nota Obtenida</th>
                  <th className="py-3 px-4">Observación Diagnóstica del Algoritmo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rubrica.map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-[#F2ECE1]/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {item.criterio}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-600">
                      {item.ponderacion_pts} pts
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.porcentaje_logrado}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-950 text-sm">
                      {item.puntos_obtenidos} pts
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-[11px]">
                      {item.observacion}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: COMPARATIVA CUENTA POR CUENTA VS SOLUCIÓN MODELO */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-slate-700" />
            <h2 className="text-base font-bold text-slate-900">
              Contraste de Balanza: Estudiante vs Solución Maestra
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Permite al profesor verificar desvíos transaccionales exactos
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 font-bold text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4 w-28">Código</th>
                  <th className="py-3 px-4">Cuenta Contable</th>
                  <th className="py-3 px-4 w-24">Naturaleza</th>
                  <th className="py-3 px-4 w-32 text-right">Saldo Estudiante</th>
                  <th className="py-3 px-4 w-32 text-right">Saldo Esperado (Modelo)</th>
                  <th className="py-3 px-4 w-28 text-right">Diferencia (Δ)</th>
                  <th className="py-3 px-4 w-28 text-center">Dictamen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparativa.map((row: any) => {
                  const isCorrect = row.estado === 'CORRECTO';
                  const isDesviado = row.estado === 'DESVIADO';

                  return (
                    <tr key={row.code} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-700">{row.code}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{row.name}</td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">{row.nature}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatMoney(row.saldo_estudiante)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-medium text-slate-600">
                        {formatMoney(row.saldo_esperado)}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono font-semibold ${
                          Math.abs(row.diferencia) < 0.01 ? 'text-slate-400' : 'text-rose-600'
                        }`}
                      >
                        {Math.abs(row.diferencia) < 0.01 ? '0.00' : formatMoney(row.diferencia)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Correcto</span>
                          </span>
                        ) : isDesviado ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            <span>Desviado</span>
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            Pendiente
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DidacticBox
        title="Fundamento Didáctico de la Auditoría Automatizada"
        tag="Evaluación Objetiva"
        description="Esta herramienta reduce la carga operativa del docente al auditar al 100% las operaciones mecánicas (cuadre de asientos, sumas iguales, valuación de inventario y conciliación bancaria), permitiendo al profesor concentrarse en la retroalimentación analítica y cualitativa del estudiante."
      />
    </div>
  );
};
