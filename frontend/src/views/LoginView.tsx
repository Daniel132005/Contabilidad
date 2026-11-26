import React, { useState } from 'react';
import { api } from '../services/api';
import { AuthUser } from '../types';
import { ArchivalBackground } from '../components/ArchivalBackground';
import {
  GraduationCap,
  UserCheck,
  Lock,
  Mail,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  UserPlus,
  User,
  ShieldAlert,
  KeyRound
} from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Estados para Registro de Usuario
  const [registerFullName, setRegisterFullName] = useState('');
  const [registerCi, setRegisterCi] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<'ESTUDIANTE' | 'DOCENTE'>('ESTUDIANTE');
  const [registerTeacherCode, setRegisterTeacherCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStandardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Por favor ingrese su correo institucional y contraseña.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await api.auth.login(email.trim(), password.trim());
      const user: AuthUser = {
        id: res.user.id,
        email: res.user.email,
        fullName: res.user.full_name,
        ci: res.user.ci,
        role: res.user.role
      };
      api.auth.saveSession(user, res.token);
      onLoginSuccess(user);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Credenciales no válidas. Verifique sus datos.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: 'DOCENTE' | 'ESTUDIANTE') => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await api.auth.quickLogin(role);
      const user: AuthUser = {
        id: res.user.id,
        email: res.user.email,
        fullName: res.user.full_name,
        ci: res.user.ci,
        role: res.user.role
      };
      api.auth.saveSession(user, res.token);
      onLoginSuccess(user);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Error al conectar con la base de datos local.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerFullName.trim() || !registerEmail.trim() || !registerPassword.trim()) {
      setErrorMsg('Por favor complete el nombre completo, correo institucional y contraseña.');
      return;
    }

    try {
      if (registerRole === 'DOCENTE' && !registerTeacherCode.trim()) {
        setErrorMsg('Para registrarse como DOCENTE debe ingresar el Código de Autorización de Cátedra.');
        return;
      }

      setLoading(true);
      setErrorMsg(null);
      const res = await api.auth.register({
        full_name: registerFullName.trim(),
        ci: registerCi.trim() || 'V-00.000.000',
        email: registerEmail.trim(),
        password: registerPassword.trim(),
        role: registerRole,
        teacher_code: registerRole === 'DOCENTE' ? registerTeacherCode.trim() : undefined
      });
      const user: AuthUser = {
        id: res.user.id,
        email: res.user.email,
        fullName: res.user.full_name,
        ci: res.user.ci,
        role: res.user.role
      };
      api.auth.saveSession(user, res.token);
      onLoginSuccess(user);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Error al registrar el nuevo usuario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen min-h-screen max-h-screen bg-[#F2ECE1] flex flex-col justify-center items-center px-4 py-2 sm:py-3 antialiased select-none overflow-y-auto sm:overflow-hidden">
      
      {/* 
        PATRÓN ESTAMPADO DE FONDO (ARCHIVAL TECHNICAL PAPER)
        Símbolos contables y estadísticos nítidos en tono sepia cálido #6B5C4B
      */}
      <ArchivalBackground opacity="opacity-[0.115]" />

      {/* 
        TARJETA PRINCIPAL DE LOGIN (MARFIL LIMPIO #FAF7F2)
        Calibrada para encajar al 100% de la pantalla sin cortes ni scrollbars.
      */}
      <div className="relative z-10 w-full max-w-[420px] my-auto">
        <div className="w-full bg-[#FAF7F2] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_10px_35px_rgba(30,36,43,0.06),0_1px_3px_rgba(30,36,43,0.04)] border border-[#E2D9C8] space-y-3 sm:space-y-3.5 animate-in fade-in zoom-in-95 duration-200">
          
          {/* CABECERA INSTITUCIONAL */}
          <div className="text-center space-y-0.5">
            <div className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1E242B] text-[#FAF7F2] font-brand font-black text-base sm:text-lg shadow-xs ring-1 ring-[#1E242B]/10 mb-0.5">
              Σ
            </div>
            <span className="text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#5C626A] block leading-tight">
              Universidad Santa María
            </span>
            <h1 className="text-xl sm:text-2xl font-black font-brand text-[#1E242B] tracking-[0.14em] leading-tight">
              SUMMA
            </h1>
            <p className="text-[11px] text-[#5C626A] font-medium leading-none">
              Simulador Contable Integrado · NIIF / VEN-NIF
            </p>
          </div>

          {/* SELECTOR DE MODO: INICIAR SESIÓN VS CREAR USUARIO */}
          <div className="flex bg-[#EDE6D8] p-1 rounded-xl gap-1 border border-[#E2D9C8]/80">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(null); }}
              className={`flex-1 py-1 text-[11px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#FAF7F2] text-[#1E242B] shadow-2xs border border-[#E2D9C8]'
                  : 'text-[#5C626A] hover:text-[#1E242B]'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(null); }}
              className={`flex-1 py-1 text-[11px] sm:text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#FAF7F2] text-[#1E242B] shadow-2xs border border-[#E2D9C8]'
                  : 'text-[#5C626A] hover:text-[#1E242B]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Crear Usuario</span>
            </button>
          </div>

          {/* NOTIFICACIÓN DE ERROR */}
          {errorMsg && (
            <div className="p-2 sm:p-2.5 bg-[#FDF2F0] border border-[#F2CBC4] rounded-xl text-[11px] text-[#9B2C1C] flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#9B2C1C]" />
              <span className="font-medium leading-snug">{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <>
              {/* SECCIÓN DE ACCESO RÁPIDO PARA DEFENSA / CLASES */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#5C626A]">
                  <Sparkles className="w-3 h-3 text-[#8C4A27]" />
                  <span>Acceso Rápido para Defensa / Clases</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Botón Docente (Acento Terracota #8C4A27) */}
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('DOCENTE')}
                    disabled={loading}
                    className="p-2 sm:p-2.5 rounded-xl border border-[#E2D9C8] hover:border-[#8C4A27] bg-[#F7F1E8] hover:bg-[#F2E8DC] transition-all text-left flex flex-col justify-between group cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between w-full mb-0.5">
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#EFE2D8] text-[#8C4A27] border border-[#DEC4B6]">
                        DOCENTE
                      </span>
                      <GraduationCap className="w-3.5 h-3.5 text-[#8C4A27] group-hover:scale-105 transition-transform" />
                    </div>
                    <span className="text-xs font-bold block text-[#1E242B] mt-0.5">
                      Prof. Tommy Curvelo
                    </span>
                    <span className="text-[9.5px] text-[#5C626A] font-medium leading-none">
                      Auditoría & Rúbrica
                    </span>
                  </button>

                  {/* Botón Estudiante (Acento Verde Bosque #1F5E4B) */}
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('ESTUDIANTE')}
                    disabled={loading}
                    className="p-2 sm:p-2.5 rounded-xl border border-[#E2D9C8] hover:border-[#1F5E4B] bg-[#F1F6F3] hover:bg-[#E7EFEA] transition-all text-left flex flex-col justify-between group cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between w-full mb-0.5">
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#E0EBE5] text-[#1F5E4B] border border-[#C5DCD0]">
                        ESTUDIANTE
                      </span>
                      <UserCheck className="w-3.5 h-3.5 text-[#1F5E4B] group-hover:scale-105 transition-transform" />
                    </div>
                    <span className="text-xs font-bold block text-[#1E242B] mt-0.5">
                      Daniel Castellano
                    </span>
                    <span className="text-[9.5px] text-[#5C626A] font-medium leading-none">
                      C.I. 30.719.731
                    </span>
                  </button>
                </div>
              </div>

              {/* SEPARADOR EQUILIBRADO Y CENTRADO */}
              <div className="flex items-center gap-2.5 py-0.5 my-0.5">
                <div className="flex-1 h-px bg-[#E2D9C8]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#5C626A]">
                  o ingreso con credenciales
                </span>
                <div className="flex-1 h-px bg-[#E2D9C8]" />
              </div>

              {/* FORMULARIO ESTÁNDAR */}
              <form onSubmit={handleStandardLogin} className="space-y-2.5 sm:space-y-3">
                <div>
                  <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                    Correo Institucional USM
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-3.5 h-3.5 text-[#7C766C] absolute left-3 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ej. daniel.castellano@usm.edu.ve"
                      className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl pl-10 pr-3 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                    Contraseña
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-3.5 h-3.5 text-[#7C766C] absolute left-3 pointer-events-none" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl pl-10 pr-3 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                    />
                  </div>
                </div>

                {/* Botón Principal (Tinta Carbón Profundo #1E242B) */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 sm:py-2.5 bg-[#1E242B] hover:bg-[#2B333D] disabled:bg-[#DCD2C2] text-[#FAF7F2] rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-0.5"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FAF7F2]" />
                      <span>Validando sesión...</span>
                    </>
                  ) : (
                    <span>Iniciar Sesión</span>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* FORMULARIO DE REGISTRO DE NUEVO USUARIO */
            <form onSubmit={handleRegister} className="space-y-2 sm:space-y-2.5">
              <div>
                <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                  Nombre y Apellido
                </label>
                <div className="relative flex items-center">
                  <User className="w-3.5 h-3.5 text-[#7C766C] absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={registerFullName}
                    onChange={(e) => setRegisterFullName(e.target.value)}
                    placeholder="ej. Carlos Mendoza"
                    className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl pl-10 pr-3 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                    Cédula (C.I.)
                  </label>
                  <input
                    type="text"
                    required
                    value={registerCi}
                    onChange={(e) => setRegisterCi(e.target.value)}
                    placeholder="V-28.500.123"
                    className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl px-2.5 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                    Rol Académico
                  </label>
                  <select
                    value={registerRole}
                    onChange={(e) => setRegisterRole(e.target.value as any)}
                    className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl px-2 py-1.5 sm:py-2 text-xs text-[#1E242B] font-bold focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] cursor-pointer"
                  >
                    <option value="ESTUDIANTE">🎓 Estudiante</option>
                    <option value="DOCENTE">👨‍🏫 Docente (Restringido)</option>
                  </select>
                </div>
              </div>

              {/* Código de Autorización Exclusivo para Docentes (Terracota #8C4A27) */}
              {registerRole === 'DOCENTE' && (
                <div className="p-2 sm:p-2.5 bg-[#FAF2ED] border border-[#ECD9CE] rounded-xl space-y-1 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#8C4A27]">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#8C4A27] shrink-0" />
                    <span>Código de Autorización de Cátedra</span>
                  </div>
                  <div className="relative flex items-center">
                    <KeyRound className="w-3.5 h-3.5 text-[#8C4A27]/70 absolute left-3 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={registerTeacherCode}
                      onChange={(e) => setRegisterTeacherCode(e.target.value)}
                      placeholder="Clave de cátedra institucional"
                      className="w-full bg-[#FAF7F2] border border-[#DFC7BA] rounded-lg pl-10 pr-3 py-1.5 text-xs text-[#1E242B] placeholder-[#B59F93] focus:outline-none focus:border-[#8C4A27] focus:ring-1 focus:ring-[#8C4A27] font-mono font-bold"
                    />
                  </div>
                  <p className="text-[9px] text-[#8C4A27]/90 font-medium leading-tight">
                    * Privilegio máximo: Acceso a soluciones modelo y rúbricas. Solo personal docente autorizado.
                  </p>
                </div>
              )}

              <div>
                <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                  Correo Electrónico (Institucional)
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-3.5 h-3.5 text-[#7C766C] absolute left-3 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    placeholder="carlos.mendoza@usm.edu.ve"
                    className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl pl-10 pr-3 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[#1E242B] block mb-0.5 leading-tight">
                  Contraseña (mínimo 4 caracteres)
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-3.5 h-3.5 text-[#7C766C] absolute left-3 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#FAF7F2] border border-[#DCD2C2] rounded-lg sm:rounded-xl pl-10 pr-3 py-1.5 sm:py-2 text-xs text-[#1E242B] placeholder-[#9A958A] focus:bg-[#FAF7F2] focus:outline-none focus:border-[#1F5E4B] focus:ring-1 focus:ring-[#1F5E4B] font-medium transition-colors"
                  />
                </div>
              </div>

              {/* Botón de Creación (Verde Bosque Sobrio #1F5E4B) */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 sm:py-2.5 bg-[#1F5E4B] hover:bg-[#184B3C] disabled:bg-[#DCD2C2] text-[#FAF7F2] rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-0.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FAF7F2]" />
                    <span>Creando usuario...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Crear Cuenta y Acceder</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* PIE DE SEGURIDAD LEGAL Y MARCO REGULATORIO */}
          <div className="pt-2 border-t border-[#EAE2D5] flex items-center justify-center gap-1.5 text-[9.5px] text-[#5C626A] font-medium text-center leading-normal">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7C766C] shrink-0" />
            <span>Autenticación Local Offline</span>
          </div>
        </div>
      </div>
    </div>
  );
};
