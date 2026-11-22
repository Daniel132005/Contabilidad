import React, { useState } from 'react';
import { Sidebar, TabType } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Currency } from './types';
import { DashboardView } from './views/DashboardView';
import { LibroDiarioView } from './views/LibroDiarioView';
import { PlanCuentasView } from './views/PlanCuentasView';
import { InventarioView } from './views/InventarioView';
import { ActivosFijosView } from './views/ActivosFijosView';
import { ReportesView } from './views/ReportesView';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getBreadcrumb = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Simulación / Dashboard';
      case 'diario':
        return 'Simulación / Caso #03 · Libro Diario';
      case 'cuentas':
        return 'Simulación / Catálogo Maestro';
      case 'inventario':
        return 'Simulación / Inventario Permanente';
      case 'activos':
        return 'Simulación / Activos Fijos & Conciliación';
      case 'reportes':
        return 'Simulación / Reportes Contables';
      default:
        return 'Simulación / Caso #03';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
      {/* Sidebar Responsive */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Contenido Principal con Contenedor Elástico y Seguro */}
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-hidden">
        <Topbar
          breadcrumb={getBreadcrumb()}
          currency={currency}
          onToggleCurrency={setCurrency}
          onOpenSidebar={() => setIsSidebarOpen(true)}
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
        </main>
      </div>
    </div>
  );
};

export default App;
