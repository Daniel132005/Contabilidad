import React, { useState, useEffect } from 'react';
import { Sidebar, TabType } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Currency, AuthUser } from './types';
import { api } from './services/api';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { LibroDiarioView } from './views/LibroDiarioView';
import { PlanCuentasView } from './views/PlanCuentasView';
import { InventarioView } from './views/InventarioView';
import { ActivosFijosView } from './views/ActivosFijosView';
import { ReportesView } from './views/ReportesView';
import { EvaluacionDocenteView } from './views/EvaluacionDocenteView';
import { ArchivalBackground } from './components/ArchivalBackground';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => api.auth.getStoredUser());
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Si un estudiante tiene seleccionada la pestaña de evaluación docente, redirigir a dashboard
  useEffect(() => {
    if (currentUser && currentUser.role === 'ESTUDIANTE' && activeTab === 'evaluacion') {
      setActiveTab('dashboard');
    }
  }, [currentUser, activeTab]);

  const handleLogout = () => {
    api.auth.clearSession();
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  // Si no hay usuario autenticado, renderizar la pantalla de Login institucional
  if (!currentUser) {
    return <LoginView onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const getBreadcrumb = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Simulación / Dashboard General';
      case 'diario':
        return 'Simulación / Libro Diario (Partida Doble)';
      case 'cuentas':
        return 'Simulación / Catálogo Maestro de Cuentas';
      case 'inventario':
        return 'Simulación / Inventario Permanente (NIC 2)';
      case 'activos':
        return 'Simulación / Activos Fijos & Tesorería';
      case 'reportes':
        return 'Simulación / Reportes y Balanza';
      case 'evaluacion':
        return 'Evaluación Docente / Auditoría de Práctica';
      default:
        return 'Simulación Contable';
    }
  };

  return (
    <div className="relative flex min-h-screen bg-[#F2ECE1] font-sans antialiased text-[#1E242B]">
      {/* Patrón Estampado de Fondo General de la Aplicación */}
      <ArchivalBackground opacity="opacity-[0.08]" />

      {/* Sidebar Responsive con control de roles */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        userRole={currentUser.role}
      />

      {/* Contenido Principal */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 w-full overflow-hidden">
        <Topbar
          breadcrumb={getBreadcrumb()}
          currency={currency}
          onToggleCurrency={setCurrency}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          user={currentUser}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-3.5 sm:p-6 md:p-8 overflow-y-auto overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <DashboardView
              currency={currency}
              onGoToDiario={() => setActiveTab('diario')}
            />
          )}

          {activeTab === 'diario' && (
            <LibroDiarioView currency={currency} />
          )}

          {activeTab === 'cuentas' && (
            <PlanCuentasView />
          )}

          {activeTab === 'inventario' && (
            <InventarioView currency={currency} />
          )}

          {activeTab === 'activos' && (
            <ActivosFijosView currency={currency} />
          )}

          {activeTab === 'reportes' && (
            <ReportesView currency={currency} />
          )}

          {activeTab === 'evaluacion' && currentUser.role === 'DOCENTE' && (
            <EvaluacionDocenteView currency={currency} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
