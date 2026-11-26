import pytest
from decimal import Decimal
from datetime import date
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
from app.modules.contabilidad.infrastructure.orm_models import (
    AccountModel,
    JournalEntryModel,
    JournalEntryLineModel,
    FixedAssetModel,
    PettyCashModel,
    BankReconciliationItemModel,
    KardexMovementModel,
    MovementTypeEnum,
    ValuationMethodEnum
)
from app.modules.evaluacion.presentation.router import get_evaluacion_auditoria

@pytest.fixture
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()

    # Seed mínimo para pruebas
    acc_caja = AccountModel(code="1.1.01.01", name="Caja Chica", account_type=AccountType.ACTIVO, nature=AccountNature.DEUDORA, level=4, is_postable=True)
    acc_banco = AccountModel(code="1.1.01.02", name="Banco Mercantil", account_type=AccountType.ACTIVO, nature=AccountNature.DEUDORA, level=4, is_postable=True)
    acc_ventas = AccountModel(code="4.1.01.01", name="Ventas", account_type=AccountType.INGRESO, nature=AccountNature.ACREEDORA, level=4, is_postable=True)
    acc_gasto = AccountModel(code="5.2.01.01", name="Gasto Depreciación", account_type=AccountType.GASTO, nature=AccountNature.DEUDORA, level=4, is_postable=True)
    acc_dep_acum = AccountModel(code="1.2.01.02", name="Deprec Acum", account_type=AccountType.ACTIVO, nature=AccountNature.ACREEDORA, level=4, is_postable=True, is_reguladora=True)

    session.add_all([acc_caja, acc_banco, acc_ventas, acc_gasto, acc_dep_acum])
    session.commit()

    # Asiento cuadrado de prueba
    entry = JournalEntryModel(entry_number=1, entry_date=date.today(), concept="Cobro por Venta", status=EntryStatus.APROBADO)
    session.add(entry)
    session.flush()

    line1 = JournalEntryLineModel(entry_id=entry.id, account_id=acc_banco.id, debit=Decimal("1000.00"), credit=Decimal("0.00"))
    line2 = JournalEntryLineModel(entry_id=entry.id, account_id=acc_ventas.id, debit=Decimal("0.00"), credit=Decimal("1000.00"))
    session.add_all([line1, line2])

    # Activo fijo
    asset = FixedAssetModel(
        account_code="1.2.01.01",
        name="Laptop",
        acquisition_date=date.today(),
        acquisition_cost=1200.0,
        salvage_value=120.0,
        useful_life_months=36,
        accrued_depreciation=30.0,
        monthly_depreciation=30.0
    )
    session.add(asset)

    # Tesorería
    box = PettyCashModel(account_code="1.1.01.01", assigned_fund=500.0, available_cash=400.0, custody_vouchers=100.0)
    bank_item = BankReconciliationItemModel(
        item_date=date.today(),
        bank_concept="Depósito cliente",
        bank_amount=Decimal("1000.00"),
        is_matched=True
    )
    session.add_all([box, bank_item])

    # Kardex
    k1 = KardexMovementModel(article_id=1, movement_date=date.today(), movement_type=MovementTypeEnum.ENTRADA, detail="Compra", quantity=10, unit_cost=100.0, total_cost=1000.0, balance_quantity=10, balance_total=1000.0)
    k2 = KardexMovementModel(article_id=1, movement_date=date.today(), movement_type=MovementTypeEnum.SALIDA, detail="Venta", quantity=4, unit_cost=100.0, total_cost=400.0, balance_quantity=6, balance_total=600.0)
    k3 = KardexMovementModel(article_id=1, movement_date=date.today(), movement_type=MovementTypeEnum.ENTRADA, detail="Compra", quantity=5, unit_cost=110.0, total_cost=550.0, balance_quantity=11, balance_total=1150.0)
    session.add_all([k1, k2, k3])

    session.commit()
    yield session
    session.close()

def test_evaluacion_docente_auditoria(db_session):
    result = get_evaluacion_auditoria(db_session)
    assert result["status"] == "success"
    assert result["nota_final_20"] >= 18.0
    assert result["resumen_indicadores"]["partida_doble_pct"] == 100.0
    assert result["resumen_indicadores"]["balanza_cuadrada"] is True
    assert result["resumen_indicadores"]["kardex_valido_pct"] == 100.0
    assert result["resumen_indicadores"]["activos_depreciados_pct"] == 100.0
    assert result["resumen_indicadores"]["conciliacion_bancaria_pct"] == 100.0
    assert len(result["rubrica"]) == 5

def test_fixed_asset_linear_depreciation():
    costo = Decimal("1200.00")
    residual = Decimal("120.00")
    meses = 36
    dep_mensual = (costo - residual) / meses
    assert dep_mensual == Decimal("30.00")
    # Valor Neto tras 12 meses
    vnl_12 = costo - (dep_mensual * 12)
    assert vnl_12 == Decimal("840.00")

def test_auth_login_and_roles(db_session):
    from app.modules.auth.presentation.router import login, quick_login, register, LoginRequest, QuickLoginRequest, RegisterRequest, hash_password
    from app.modules.contabilidad.infrastructure.orm_models import UserModel

    user_doc = UserModel(
        email="docente.test@usm.edu.ve",
        password_hash=hash_password("clave123"),
        full_name="Profesor Evaluador",
        ci="V-11.222.333",
        role="DOCENTE",
        is_active=True
    )
    user_est = UserModel(
        email="estudiante.test@usm.edu.ve",
        password_hash=hash_password("clave123"),
        full_name="Estudiante Práctica",
        ci="30.123.456",
        role="ESTUDIANTE",
        is_active=True
    )
    db_session.add_all([user_doc, user_est])
    db_session.commit()

    # Login estándar
    res_doc = login(LoginRequest(email="docente.test@usm.edu.ve", password="clave123"), db_session)
    assert res_doc["status"] == "success"
    assert res_doc["user"]["role"] == "DOCENTE"

    # Login rápido
    res_est = quick_login(QuickLoginRequest(role="ESTUDIANTE"), db_session)
    assert res_est["status"] == "success"
    assert res_est["user"]["role"] == "ESTUDIANTE"

    # Registro de nuevo usuario (Estudiante libre)
    reg_payload = RegisterRequest(
        full_name="Nuevo Alumno USM",
        ci="V-31.000.111",
        email="nuevo.alumno@usm.edu.ve",
        password="password2026",
        role="ESTUDIANTE"
    )
    res_reg = register(reg_payload, db_session)
    assert res_reg["status"] == "success"
    assert res_reg["user"]["full_name"] == "Nuevo Alumno USM"
    assert res_reg["user"]["role"] == "ESTUDIANTE"

    # Intento no autorizado de registrar Docente (sin clave de cátedra) -> debe lanzar 403
    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc_info:
        register(
            RegisterRequest(
                full_name="Falso Profesor",
                ci="V-10.000.000",
                email="falso.prof@usm.edu.ve",
                password="password2026",
                role="DOCENTE",
                teacher_code="clave_incorrecta"
            ),
            db_session
        )
    assert exc_info.value.status_code == 403

    # Registro exitoso de Docente con clave de cátedra institucional válida
    res_doc_auth = register(
        RegisterRequest(
            full_name="Profesor Adjunto USM",
            ci="V-14.555.666",
            email="prof.adjunto@usm.edu.ve",
            password="password2026",
            role="DOCENTE",
            teacher_code="USM-DOCENTE-2026"
        ),
        db_session
    )
    assert res_doc_auth["status"] == "success"
    assert res_doc_auth["user"]["role"] == "DOCENTE"
