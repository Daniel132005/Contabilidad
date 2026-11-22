from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from typing import List, Optional
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
from app.modules.contabilidad.domain.exceptions import (
    UnbalancedJournalEntryError,
    NonPostableAccountError,
    InvalidEntryLineError,
    MinimumLinesRequiredError
)

# Precisión decimal estándar de 2 decimales para dinero
MONEY_PRECISION = Decimal("0.01")

def quantize_money(amount: Decimal) -> Decimal:
    """Asegura el redondeo bancario estándar a 2 decimales"""
    return amount.quantize(MONEY_PRECISION, rounding=ROUND_HALF_UP)

@dataclass
class Account:
    """Entidad Cuenta del Plan Único de Cuentas (Estructura de Árbol)"""
    id: Optional[int]
    code: str                  # Ej: "1.1.01.001"
    name: str                  # Ej: "Caja General"
    account_type: AccountType  # ACTIVO, PASIVO, etc.
    nature: AccountNature      # DEUDORA, ACREEDORA
    level: int                 # 1 = Clase, 2 = Grupo, 3 = Cuenta, 4 = Subcuenta
    parent_id: Optional[int] = None
    is_postable: bool = True   # True = Imputable / Detalle (hoja). False = Agrupación (padre)
    is_active: bool = True

    def validate_can_receive_movement(self):
        """Invariante: Solo las cuentas de último nivel (imputables) reciben movimientos"""
        if not self.is_postable:
            raise NonPostableAccountError(self.code, self.name)

@dataclass
class JournalEntryLine:
    """Línea o apunte individual de un asiento contable"""
    id: Optional[int]
    account_id: int
    account_code: str
    account_name: str
    debit: Decimal = Decimal("0.00")
    credit: Decimal = Decimal("0.00")
    description: Optional[str] = None
    third_party_id: Optional[int] = None

    def __post_init__(self):
        self.debit = quantize_money(Decimal(str(self.debit)))
        self.credit = quantize_money(Decimal(str(self.credit)))

        if self.debit < Decimal("0.00") or self.credit < Decimal("0.00"):
            raise InvalidEntryLineError("Los importes del Debe y del Haber no pueden ser negativos.")

        if self.debit == Decimal("0.00") and self.credit == Decimal("0.00"):
            raise InvalidEntryLineError("Una línea de asiento debe tener un importe mayor a cero en el Debe o en el Haber.")

        if self.debit > Decimal("0.00") and self.credit > Decimal("0.00"):
            raise InvalidEntryLineError("Una línea no puede tener importe simultáneamente en el Debe y en el Haber.")

@dataclass
class JournalEntry:
    """Agregado Raíz: Asiento Contable (Garantiza Partida Doble)"""
    id: Optional[int]
    entry_number: int
    entry_date: date
    concept: str
    status: EntryStatus = EntryStatus.APROBADO
    currency_code: str = "USD"
    exchange_rate: Decimal = Decimal("1.0000")
    lines: List[JournalEntryLine] = field(default_factory=list)

    @property
    def total_debit(self) -> Decimal:
        return quantize_money(sum((line.debit for line in self.lines), Decimal("0.00")))

    @property
    def total_credit(self) -> Decimal:
        return quantize_money(sum((line.credit for line in self.lines), Decimal("0.00")))

    @property
    def is_balanced(self) -> bool:
        return self.total_debit == self.total_credit

    def validate_invariants(self):
        """Invariante crítico: Valida que la partida doble se cumpla estrictamente"""
        if len(self.lines) < 2:
            raise MinimumLinesRequiredError()

        diff = abs(self.total_debit - self.total_credit)
        if diff != Decimal("0.00"):
            raise UnbalancedJournalEntryError(self.total_debit, self.total_credit, diff)

    def add_line(self, line: JournalEntryLine):
        self.lines.append(line)
