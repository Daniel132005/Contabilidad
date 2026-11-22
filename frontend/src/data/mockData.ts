import {
  AccountItem,
  JournalEntryItem,
  KardexMovement,
  FixedAssetItem,
  BalanzaItem
} from '../types';

export const INITIAL_ACCOUNTS: AccountItem[] = [
  { id: '1', code: '1', name: 'Activo', nature: 'Deudora', levelType: 'GRUPO', isPostable: false },
  { id: '1.1', code: '1.1', name: 'Activo Corriente', nature: 'Deudora', levelType: 'SUBGRUPO', isPostable: false, parentId: '1' },
  { id: '1.1.01', code: '1.1.01', name: 'Efectivo y Equivalentes de Efectivo', nature: 'Deudora', levelType: 'RUBRO', isPostable: false, parentId: '1.1' },
  { id: '1.1.01.01', code: '1.1.01.01', name: 'Caja Chica', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '1.1.01', categoryPath: 'Activo Corriente > Efectivo y Equivalentes' },
  { id: '1.1.01.02', code: '1.1.01.02', name: 'Banco Mercantil - Cta Cte', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '1.1.01', categoryPath: 'Activo Corriente > Efectivo y Equivalentes' },
  { id: '1.1.02', code: '1.1.02', name: 'Cuentas por Cobrar Comerciales', nature: 'Deudora', levelType: 'RUBRO', isPostable: false, parentId: '1.1' },
  { id: '1.1.02.01', code: '1.1.02.01', name: 'Clientes Nacionales', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '1.1.02', categoryPath: 'Activo Corriente > Cuentas por Cobrar' },
  { id: '1.1.05.01', code: '1.1.05.01', name: 'Inventario de Mercancías', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '1.1', categoryPath: 'Activo Corriente > Inventarios' },
  { id: '1.2', code: '1.2', name: 'Activo No Corriente', nature: 'Deudora', levelType: 'SUBGRUPO', isPostable: false, parentId: '1' },
  { id: '1.2.01', code: '1.2.01', name: 'Propiedad, Planta y Equipo', nature: 'Deudora', levelType: 'RUBRO', isPostable: false, parentId: '1.2' },
  { id: '1.2.01.01', code: '1.2.01.01', name: 'Mobiliario y Equipos de Oficina', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '1.2.01', categoryPath: 'Activo No Corriente > Propiedad, Planta y Equipo' },
  { id: '1.2.01.99', code: '1.2.01.99', name: 'Depreciación Acumulada Mobiliario', nature: 'Acreedora', levelType: 'DETALLE', isPostable: true, isReguladora: true, parentId: '1.2.01', categoryPath: 'Activo No Corriente > Reguladora de Activo' },

  { id: '2', code: '2', name: 'Pasivo', nature: 'Acreedora', levelType: 'GRUPO', isPostable: false },
  { id: '2.1', code: '2.1', name: 'Pasivo Corriente', nature: 'Acreedora', levelType: 'SUBGRUPO', isPostable: false, parentId: '2' },
  { id: '2.1.01', code: '2.1.01', name: 'Cuentas por Pagar Comerciales', nature: 'Acreedora', levelType: 'RUBRO', isPostable: false, parentId: '2.1' },
  { id: '2.1.01.01', code: '2.1.01.01', name: 'Proveedores Nacionales', nature: 'Acreedora', levelType: 'DETALLE', isPostable: true, parentId: '2.1.01', categoryPath: 'Pasivo Corriente > Cuentas por Pagar' },

  { id: '3', code: '3', name: 'Patrimonio Neto', nature: 'Acreedora', levelType: 'GRUPO', isPostable: false },
  { id: '3.1', code: '3.1', name: 'Capital Social', nature: 'Acreedora', levelType: 'SUBGRUPO', isPostable: false, parentId: '3' },
  { id: '3.1.01', code: '3.1.01', name: 'Capital Suscrito y Pagado', nature: 'Acreedora', levelType: 'DETALLE', isPostable: true, parentId: '3.1', categoryPath: 'Patrimonio > Capital' },

  { id: '4', code: '4', name: 'Ingresos', nature: 'Acreedora', levelType: 'GRUPO', isPostable: false },
  { id: '4.1', code: '4.1', name: 'Ingresos Operacionales', nature: 'Acreedora', levelType: 'SUBGRUPO', isPostable: false, parentId: '4' },
  { id: '4.1.01', code: '4.1.01', name: 'Ventas de Mercancía', nature: 'Acreedora', levelType: 'DETALLE', isPostable: true, parentId: '4.1', categoryPath: 'Ingresos > Operacionales' },
  { id: '4.2.01.05', code: '4.2.01.05', name: 'Descuentos en Compras', nature: 'Acreedora', levelType: 'DETALLE', isPostable: true, parentId: '4.1', categoryPath: 'Ingresos > Descuentos Comerciales' },

  { id: '5', code: '5', name: 'Gastos y Costos', nature: 'Deudora', levelType: 'GRUPO', isPostable: false },
  { id: '5.1', code: '5.1', name: 'Costo de Ventas', nature: 'Deudora', levelType: 'SUBGRUPO', isPostable: false, parentId: '5' },
  { id: '5.1.01', code: '5.1.01', name: 'Costo de Mercancía Vendida', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '5.1', categoryPath: 'Costos > Costo de Ventas' },
  { id: '5.2.01.01', code: '5.2.01.01', name: 'Gastos Operativos y Deprec.', nature: 'Deudora', levelType: 'DETALLE', isPostable: true, parentId: '5', categoryPath: 'Gastos > Operativos' },
];

export const INITIAL_JOURNAL_ENTRY: JournalEntryItem = {
  id: 'asiento-04',
  number: '04',
  date: '14 Oct 2024',
  description: 'Pago de Fac. #402 por $1,250.00 mediante transferencia, descuento por pronto pago 2% ($25.00).',
  lines: [
    {
      id: 'l-1',
      accountId: '2.1.01.01',
      accountCode: '2.1.01.01',
      accountName: 'Proveedores Nacionales',
      accountPath: 'Pasivo Corriente › Cuentas por Pagar',
      auxiliary: 'Nacional C.A.',
      debit: 1250.00,
      credit: 0
    },
    {
      id: 'l-2',
      accountId: '1.1.01.02',
      accountCode: '1.1.02.01',
      accountName: 'Banco Mercantil',
      accountPath: 'Activo Corriente › Efectivo y Equivalentes',
      auxiliary: 'Cta. Cte. #0105',
      debit: 0,
      credit: 1225.00
    },
    {
      id: 'l-3',
      accountId: '4.2.01.05',
      accountCode: '4.2.01.05',
      accountName: 'Descuentos en Compras',
      accountPath: 'Ingresos › Descuentos Comerciales',
      auxiliary: 'Pronto pago 2%',
      debit: 0,
      credit: 25.00
    }
  ]
};

export const RECENT_JOURNAL_ENTRIES = [
  { id: '1', date: '14 Oct', number: '04', concept: 'Pago de Fac. #402', amount: 1250.00 },
  { id: '2', date: '12 Oct', number: '03', concept: 'Venta de mercancía', amount: 3400.00 },
  { id: '3', date: '09 Oct', number: '02', concept: 'Equipo de oficina', amount: 2180.00 },
  { id: '4', date: '05 Oct', number: '01', concept: 'Aporte de capital', amount: 25000.00 },
];

export const KARDEX_ITEMS: KardexMovement[] = [
  {
    id: 'k-1',
    date: '01 Oct',
    detail: 'Inventario Inicial',
    referenceType: 'Asiento',
    referenceDoc: '#01',
    balanceQty: 80,
    balanceUnitCost: 820.00,
    balanceTotal: 65600.00
  },
  {
    id: 'k-2',
    date: '05 Oct',
    detail: 'Compra Factura #1089',
    referenceType: 'TecnoMayor C.A.',
    referenceDoc: '',
    entryQty: 100,
    entryUnitCost: 850.00,
    entryTotal: 85000.00,
    balanceQty: 180,
    balanceTotal: 150600.00
  },
  {
    id: 'k-3',
    date: '11 Oct',
    detail: 'Venta Factura #0341',
    referenceType: 'Capa 01',
    referenceDoc: '',
    exitQty: 60,
    exitUnitCost: 820.00,
    exitTotal: 49200.00,
    balanceQty: 120,
    balanceTotal: 101400.00
  },
  {
    id: 'k-4',
    date: '18 Oct',
    detail: 'Venta Factura #0355',
    referenceType: 'Capas 01 & 02',
    referenceDoc: '',
    exitQty: 38,
    exitUnitCost: 835.79,
    exitTotal: 31760.00,
    balanceQty: 82,
    balanceUnitCost: 850.00,
    balanceTotal: 69640.00
  },
  {
    id: 'k-5',
    date: '24 Oct',
    detail: 'Compra Factura #1120',
    referenceType: 'Distribuidora Global',
    referenceDoc: '',
    entryQty: 60,
    entryUnitCost: 860.00,
    entryTotal: 51600.00,
    balanceQty: 142,
    balanceTotal: 119990.00
  }
];

export const FIXED_ASSETS: FixedAssetItem[] = [
  {
    id: 'fa-1',
    name: 'Mobiliario y Equipos de Oficina',
    accountCode: 'Cta. 1.2.01.01',
    specification: 'Escritorios ergonómicos y archivadores',
    acquisitionCost: 14200.00,
    consumedMonths: 36,
    totalMonths: 120,
    monthlyDepreciation: 118.33,
    accruedDepreciation: 4260.00,
    netBookValue: 9940.00
  },
  {
    id: 'fa-2',
    name: 'Servidores y Equipos de Cómputo',
    accountCode: 'Cta. 1.2.01.02',
    specification: 'Servidores Dell Rack & Workstations',
    acquisitionCost: 22800.00,
    consumedMonths: 24,
    totalMonths: 60,
    monthlyDepreciation: 380.00,
    accruedDepreciation: 9120.00,
    netBookValue: 13680.00
  },
  {
    id: 'fa-3',
    name: 'Vehículo de Reparto Utilitario',
    accountCode: 'Cta. 1.2.01.03',
    specification: 'Van de Distribución Logística',
    acquisitionCost: 32000.00,
    consumedMonths: 48,
    totalMonths: 60,
    monthlyDepreciation: 533.33,
    accruedDepreciation: 25600.00,
    netBookValue: 6400.00
  },
  {
    id: 'fa-4',
    name: 'Maquinaria de Ensamblaje',
    accountCode: 'Cta. 1.2.01.04',
    specification: 'Línea de Sellado Neumático',
    acquisitionCost: 18400.00,
    consumedMonths: 15,
    totalMonths: 120,
    monthlyDepreciation: 153.33,
    accruedDepreciation: 2300.00,
    netBookValue: 16100.00
  }
];

export const BANK_RECONCILIATION_ROWS = [
  {
    date: '02 May',
    bankConcept: 'Depósito Clientes #104',
    bankAmount: 12400.00,
    ledgerConcept: 'Depósito Clientes #104',
    ledgerAmount: 12400.00,
    status: 'Pareado'
  },
  {
    date: '08 May',
    bankConcept: 'Pago Proveedor L-88',
    bankAmount: -4200.00,
    ledgerConcept: 'Cheque #3041 Proveedor',
    ledgerAmount: -4200.00,
    status: 'Pareado'
  },
  {
    date: '15 May',
    bankConcept: 'Transferencia Nómina',
    bankAmount: -8500.00,
    ledgerConcept: 'Asiento Planilla Quincenal',
    ledgerAmount: -8500.00,
    status: 'Pareado'
  },
  {
    date: '21 May',
    bankConcept: 'Cobro Factura #0341',
    bankAmount: 6200.00,
    ledgerConcept: 'Ingreso Cobranzas',
    ledgerAmount: 6200.00,
    status: 'Pareado'
  },
  {
    date: '28 May',
    bankConcept: 'Débito Comisión Mantenimiento',
    bankAmount: -45.00,
    ledgerConcept: 'Gasto Bancario N/D #402',
    ledgerAmount: -45.00,
    status: 'Pareado'
  },
  {
    date: '30 May',
    bankConcept: 'Depósito en Tránsito remesa',
    bankAmount: 1500.00,
    ledgerConcept: 'Depósito Cierre Diario',
    ledgerAmount: 1500.00,
    status: 'Conciliado temporal'
  }
];

export const BALANZA_ITEMS: BalanzaItem[] = [
  { code: '1.1.01.01', description: 'Caja Chica', categoryBadge: 'ACTIVO', debe: 1500.00, haber: 500.00, saldoDeudor: 1000.00, saldoAcreedor: 0 },
  { code: '1.1.01.02', description: 'Banco Mercantil', categoryBadge: 'ACTIVO', debe: 65200.00, haber: 21450.00, saldoDeudor: 43750.00, saldoAcreedor: 0 },
  { code: '1.1.02.01', description: 'Cuentas por Cobrar Comerciales', categoryBadge: 'ACTIVO', debe: 18400.00, haber: 6200.00, saldoDeudor: 12200.00, saldoAcreedor: 0 },
  { code: '1.1.05.01', description: 'Inventario de Mercancías', categoryBadge: 'ACTIVO', debe: 85000.00, haber: 33400.00, saldoDeudor: 51600.00, saldoAcreedor: 0 },
  { code: '1.2.01.01', description: 'Mobiliario y Equipos', categoryBadge: 'NO CORRIENTE', debe: 14200.00, haber: 0.00, saldoDeudor: 14200.00, saldoAcreedor: 0 },
  { code: '1.2.01.99', description: 'Deprec. Acum. Mobiliario (-)', categoryBadge: 'REGULADORA', isReguladora: true, debe: 0.00, haber: 4260.00, saldoDeudor: 0, saldoAcreedor: 4260.00 },
  { code: '2.1.01.01', description: 'Proveedores Nacionales', categoryBadge: 'PASIVO', debe: 12400.00, haber: 26500.00, saldoDeudor: 0, saldoAcreedor: 14100.00 },
  { code: '3.1.01.01', description: 'Capital Social Suscrito', categoryBadge: 'PATRIMONIO', debe: 0.00, haber: 50000.00, saldoDeudor: 0, saldoAcreedor: 50000.00 },
  { code: '4.1.01.01', description: 'Ingresos por Ventas', categoryBadge: 'INGRESOS', debe: 0.00, haber: 58340.00, saldoDeudor: 0, saldoAcreedor: 58340.00 },
  { code: '5.1.01.01', description: 'Costo de Ventas', categoryBadge: 'COSTOS', debe: 33400.00, haber: 0.00, saldoDeudor: 33400.00, saldoAcreedor: 0 },
  { code: '5.2.01.01', description: 'Gastos Operativos y Deprec.', categoryBadge: 'GASTOS', debe: 4260.00, haber: 0.00, saldoDeudor: 4260.00, saldoAcreedor: 0 },
];
