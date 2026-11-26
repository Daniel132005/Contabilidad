export type Currency = 'USD' | 'VES';

export type UserRole = 'DOCENTE' | 'ESTUDIANTE';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  ci: string;
  role: UserRole;
}

export type AccountNature = 'Deudora' | 'Acreedora';
export type AccountLevelType = 'GRUPO' | 'SUBGRUPO' | 'RUBRO' | 'DETALLE';

export interface AccountItem {
  id: string;
  code: string;
  name: string;
  nature: AccountNature;
  levelType: AccountLevelType;
  isPostable: boolean;
  isReguladora?: boolean;
  parentId?: string;
  categoryPath?: string;
}

export interface JournalEntryLineItem {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  accountPath: string;
  auxiliary: string;
  debit: number;
  credit: number;
}

export interface JournalEntryItem {
  id: string;
  number: string;
  date: string;
  description: string;
  lines: JournalEntryLineItem[];
}

export type ValuationMethod = 'PEPS' | 'UEPS' | 'PROMEDIO';

export interface KardexMovement {
  id: string;
  date: string;
  detail: string;
  referenceType: string;
  referenceDoc: string;
  badge?: string;
  entryQty?: number;
  entryUnitCost?: number;
  entryTotal?: number;
  exitQty?: number;
  exitUnitCost?: number;
  exitTotal?: number;
  balanceQty: number;
  balanceUnitCost?: number;
  balanceTotal: number;
}

export interface FixedAssetItem {
  id: string;
  name: string;
  accountCode: string;
  specification: string;
  acquisitionCost: number;
  consumedMonths: number;
  totalMonths: number;
  monthlyDepreciation: number;
  accruedDepreciation: number;
  netBookValue: number;
}

export interface BankReconciliationItem {
  id: string;
  date: string;
  concept: string;
  amount: number;
  isMatched: boolean;
  matchType?: string;
}

export interface BalanzaItem {
  code: string;
  description: string;
  categoryBadge: string;
  isReguladora?: boolean;
  debe: number;
  haber: number;
  saldoDeudor: number;
  saldoAcreedor: number;
}
