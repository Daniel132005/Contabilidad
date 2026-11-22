import pytest
from datetime import date
from decimal import Decimal
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
from app.modules.contabilidad.domain.models import Account, JournalEntry, JournalEntryLine
from app.modules.contabilidad.domain.exceptions import (
    UnbalancedJournalEntryError,
    NonPostableAccountError,
    InvalidEntryLineError,
    MinimumLinesRequiredError
)

def test_account_invariants_postable():
    # Una cuenta de agrupación (padre) no admite movimientos directos
    parent_account = Account(
        id=1,
        code="1.1",
        name="Activo Corriente",
        account_type=AccountType.ACTIVO,
        nature=AccountNature.DEUDORA,
        level=2,
        is_postable=False
    )
    with pytest.raises(NonPostableAccountError):
        parent_account.validate_can_receive_movement()

    # Una cuenta hoja/detalle sí admite movimientos
    leaf_account = Account(
        id=2,
        code="1.1.01.01",
        name="Caja Chica",
        account_type=AccountType.ACTIVO,
        nature=AccountNature.DEUDORA,
        level=4,
        is_postable=True
    )
    # No debe levantar excepción
    leaf_account.validate_can_receive_movement()

def test_journal_entry_line_validation():
    # Debe rechazar valores negativos
    with pytest.raises(InvalidEntryLineError):
        JournalEntryLine(
            id=1,
            account_id=2,
            account_code="1.1.01.01",
            account_name="Caja Chica",
            debit=Decimal("-10.00"),
            credit=Decimal("0.00")
        )

    # Debe rechazar tener simultáneamente Debe y Haber en la misma línea
    with pytest.raises(InvalidEntryLineError):
        JournalEntryLine(
            id=1,
            account_id=2,
            account_code="1.1.01.01",
            account_name="Caja Chica",
            debit=Decimal("100.00"),
            credit=Decimal("50.00")
        )

    # Debe rechazar tener 0 en ambos campos
    with pytest.raises(InvalidEntryLineError):
        JournalEntryLine(
            id=1,
            account_id=2,
            account_code="1.1.01.01",
            account_name="Caja Chica",
            debit=Decimal("0.00"),
            credit=Decimal("0.00")
        )

def test_journal_entry_double_entry_balance():
    # Caso 1: Asiento Cuadrado (Partida Doble Cumplida: Debe 1250 == Haber 1250)
    entry = JournalEntry(
        id=1,
        entry_number=4,
        entry_date=date(2024, 10, 14),
        concept="Pago Proveedores Nacionales con descuento pronto pago",
        status=EntryStatus.APROBADO
    )

    # Línea 1: Proveedores Nacionales (Debe $1,250.00)
    entry.add_line(JournalEntryLine(
        id=1,
        account_id=10,
        account_code="2.1.01.01",
        account_name="Proveedores Nacionales",
        debit=Decimal("1250.00"),
        credit=Decimal("0.00")
    ))

    # Línea 2: Banco Mercantil (Haber $1,225.00)
    entry.add_line(JournalEntryLine(
        id=2,
        account_id=20,
        account_code="1.1.01.02",
        account_name="Banco Mercantil",
        debit=Decimal("0.00"),
        credit=Decimal("1225.00")
    ))

    # Línea 3: Descuentos en Compras (Haber $25.00)
    entry.add_line(JournalEntryLine(
        id=3,
        account_id=30,
        account_code="4.2.01.05",
        account_name="Descuentos en Compras",
        debit=Decimal("0.00"),
        credit=Decimal("25.00")
    ))

    assert entry.total_debit == Decimal("1250.00")
    assert entry.total_credit == Decimal("1250.00")
    assert entry.is_balanced is True
    # Invariante válida sin excepción
    entry.validate_invariants()

def test_journal_entry_unbalanced_raises_error():
    # Caso 2: Asiento Descuadrado (Debe 1000 != Haber 800)
    entry = JournalEntry(
        id=2,
        entry_number=5,
        entry_date=date(2024, 10, 15),
        concept="Asiento de prueba descuadrado",
        status=EntryStatus.APROBADO
    )

    entry.add_line(JournalEntryLine(
        id=1,
        account_id=1,
        account_code="1.1.01.01",
        account_name="Caja Chica",
        debit=Decimal("1000.00"),
        credit=Decimal("0.00")
    ))

    entry.add_line(JournalEntryLine(
        id=2,
        account_id=2,
        account_code="4.1.01.01",
        account_name="Ventas de Mercancía",
        debit=Decimal("0.00"),
        credit=Decimal("800.00")
    ))

    assert entry.is_balanced is False
    with pytest.raises(UnbalancedJournalEntryError) as exc_info:
        entry.validate_invariants()

    assert "está descuadrado" in str(exc_info.value)

def test_journal_entry_minimum_lines():
    # Caso 3: Asiento con solo 1 línea debe fallar
    entry = JournalEntry(
        id=3,
        entry_number=6,
        entry_date=date(2024, 10, 16),
        concept="Asiento incompleto",
        status=EntryStatus.APROBADO
    )
    entry.add_line(JournalEntryLine(
        id=1,
        account_id=1,
        account_code="1.1.01.01",
        account_name="Caja Chica",
        debit=Decimal("100.00"),
        credit=Decimal("0.00")
    ))
    with pytest.raises(MinimumLinesRequiredError):
        entry.validate_invariants()
