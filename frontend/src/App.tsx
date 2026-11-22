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
  const [activeTab, setActiveTab] = useState<TabType>('cuentas');
  const [currency, setCurrency] = useState<Currency>('USD');

  const getBreadcrumb = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Simulación / Dashboard';
      case 'diario':
        return 'Simulación / Caso #03';
      case 'cuentas':
        return 'Simulación / Caso #03';
      case 'inventario':
        return 'Simulación / Caso #03';
      case 'activos':
        return 'Simulación / Activos Fijos & Conciliación';
      case 'reportes':
        return 'Simulación / Reportes Contables';
      default:
        return 'Simulación / Caso #03';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* Sidebar Fijo a la Izquierda */}
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Contenido Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          breadcrumb={getBreadcrumb()}
          currency={currency}
          onToggleCurrency={setCurrency}
        />

        <main className="flex-1 p-8 overflow-y-auto">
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
