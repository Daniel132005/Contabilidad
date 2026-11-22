from enum import Enum

class AccountType(str, Enum):
    ACTIVO = "ACTIVO"
    PASIVO = "PASIVO"
    PATRIMONIO = "PATRIMONIO"
    INGRESO = "INGRESO"
    COSTO = "COSTO"
    GASTO = "GASTO"

class AccountNature(str, Enum):
    DEUDORA = "DEUDORA"     # Aumenta por el Debe (Activo, Costo, Gasto)
    ACREEDORA = "ACREEDORA" # Aumenta por el Haber (Pasivo, Patrimonio, Ingreso)

class EntryStatus(str, Enum):
    BORRADOR = "BORRADOR"
    APROBADO = "APROBADO"
    ANULADO = "ANULADO"
