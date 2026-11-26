from datetime import date
from decimal import Decimal
from sqlalchemy.orm import Session
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
from app.modules.contabilidad.infrastructure.orm_models import (
    AccountModel,
    JournalEntryModel,
    JournalEntryLineModel,
    ArticleModel,
    KardexMovementModel,
    MovementTypeEnum,
    ValuationMethodEnum,
    FixedAssetModel,
    PettyCashModel,
    BankReconciliationItemModel,
    UserModel
)
import hashlib

def run_seed(db: Session):
    # 1. Seed Plan de Cuentas si está vacío
    if db.query(AccountModel).count() == 0:
        cuentas_base = [
            ("1", "Activo", AccountType.ACTIVO, AccountNature.DEUDORA, 1, False, False),
            ("1.1", "Activo Corriente", AccountType.ACTIVO, AccountNature.DEUDORA, 2, False, False),
            ("1.1.01", "Efectivo y Equivalentes de Efectivo", AccountType.ACTIVO, AccountNature.DEUDORA, 3, False, False),
            ("1.1.01.01", "Caja Chica", AccountType.ACTIVO, AccountNature.DEUDORA, 4, True, False),
            ("1.1.01.02", "Banco Mercantil - Cta Cte", AccountType.ACTIVO, AccountNature.DEUDORA, 4, True, False),
            ("1.1.02", "Cuentas por Cobrar Comerciales", AccountType.ACTIVO, AccountNature.DEUDORA, 3, False, False),
            ("1.1.02.01", "Clientes Nacionales", AccountType.ACTIVO, AccountNature.DEUDORA, 4, True, False),
            ("1.1.05.01", "Inventario de Mercancías", AccountType.ACTIVO, AccountNature.DEUDORA, 4, True, False),
            ("1.2", "Activo No Corriente", AccountType.ACTIVO, AccountNature.DEUDORA, 2, False, False),
            ("1.2.01", "Propiedad, Planta y Equipo", AccountType.ACTIVO, AccountNature.DEUDORA, 3, False, False),
            ("1.2.01.01", "Mobiliario y Equipos de Oficina", AccountType.ACTIVO, AccountNature.DEUDORA, 4, True, False),
            ("1.2.01.99", "Depreciación Acumulada Mobiliario", AccountType.ACTIVO, AccountNature.ACREEDORA, 4, True, True),
            ("2", "Pasivo", AccountType.PASIVO, AccountNature.ACREEDORA, 1, False, False),
            ("2.1", "Pasivo Corriente", AccountType.PASIVO, AccountNature.ACREEDORA, 2, False, False),
            ("2.1.01", "Cuentas por Pagar Comerciales", AccountType.PASIVO, AccountNature.ACREEDORA, 3, False, False),
            ("2.1.01.01", "Proveedores Nacionales", AccountType.PASIVO, AccountNature.ACREEDORA, 4, True, False),
            ("3", "Patrimonio Neto", AccountType.PATRIMONIO, AccountNature.ACREEDORA, 1, False, False),
            ("3.1", "Capital Social", AccountType.PATRIMONIO, AccountNature.ACREEDORA, 2, False, False),
            ("3.1.01", "Capital Suscrito y Pagado", AccountType.PATRIMONIO, AccountNature.ACREEDORA, 3, True, False),
            ("4", "Ingresos", AccountType.INGRESO, AccountNature.ACREEDORA, 1, False, False),
            ("4.1", "Ingresos Operacionales", AccountType.INGRESO, AccountNature.ACREEDORA, 2, False, False),
            ("4.1.01", "Ventas de Mercancía", AccountType.INGRESO, AccountNature.ACREEDORA, 3, True, False),
            ("4.2.01.05", "Descuentos en Compras", AccountType.INGRESO, AccountNature.ACREEDORA, 4, True, False),
            ("5", "Gastos y Costos", AccountType.COSTO, AccountNature.DEUDORA, 1, False, False),
            ("5.1", "Costo de Ventas", AccountType.COSTO, AccountNature.DEUDORA, 2, False, False),
            ("5.1.01", "Costo de Mercancía Vendida", AccountType.COSTO, AccountNature.DEUDORA, 3, True, False),
            ("5.2.01.01", "Gastos Operativos y Deprec.", AccountType.GASTO, AccountNature.DEUDORA, 4, True, False),
        ]
        for codigo, nombre, tipo, nat, nivel, imp, reg in cuentas_base:
            db.add(AccountModel(
                code=codigo,
                name=nombre,
                account_type=tipo,
                nature=nat,
                level=nivel,
                is_postable=imp,
                is_reguladora=reg
            ))
        db.commit()

    # 2. Seed Usuarios para Control de Acceso y Roles (Docente vs Estudiante)
    if db.query(UserModel).count() == 0:
        def h_pass(p: str) -> str:
            return hashlib.sha256(p.strip().encode("utf-8")).hexdigest()

        demo_users = [
            UserModel(
                email="profesor.curvelo@usm.edu.ve",
                password_hash=h_pass("docente2026"),
                full_name="Prof. Tommy Curvelo",
                ci="V-12.345.678",
                role="DOCENTE",
                is_active=True
            ),
            UserModel(
                email="daniel.castellano@usm.edu.ve",
                password_hash=h_pass("estudiante2026"),
                full_name="Daniel Castellano",
                ci="30.719.731",
                role="ESTUDIANTE",
                is_active=True
            ),
            UserModel(
                email="samuel.kostko@usm.edu.ve",
                password_hash=h_pass("estudiante2026"),
                full_name="Samuel Kostko",
                ci="30.547.862",
                role="ESTUDIANTE",
                is_active=True
            )
        ]
        db.add_all(demo_users)
        db.commit()

    # 3. Seed Asientos iniciales si está vacío
    if db.query(JournalEntryModel).count() == 0:
        caja = db.query(AccountModel).filter(AccountModel.code.in_(["1.1.01.01", "1.1.01.1"])).first()
        banco = db.query(AccountModel).filter(AccountModel.code.in_(["1.1.01.02", "1.1.01.2"])).first()
        capital = db.query(AccountModel).filter(AccountModel.code.in_(["3.1.01", "3.1.01.01"])).first()
        mobiliario = db.query(AccountModel).filter(AccountModel.code.in_(["1.2.01.01", "1.2.01.1"])).first()
        ventas = db.query(AccountModel).filter(AccountModel.code.in_(["4.1.01", "4.1.01.01"])).first()
        proveedores = db.query(AccountModel).filter(AccountModel.code.in_(["2.1.01.01", "2.1.01.1"])).first()
        descuentos = db.query(AccountModel).filter(AccountModel.code.in_(["4.2.01.05", "4.2.01.5"])).first()
        daniel = db.query(UserModel).filter(UserModel.email == "daniel.castellano@usm.edu.ve").first()
        samuel = db.query(UserModel).filter(UserModel.email == "samuel.kostko@usm.edu.ve").first()

        # Asiento #01: Aporte de Capital (Apertura compartida de cátedra)
        e1 = JournalEntryModel(entry_number=1, entry_date=date(2024, 10, 5), concept="Aporte de capital de socios fundadores", user_id=None)
        db.add(e1)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=e1.id, account_id=banco.id, debit=25000.00, credit=0.00, auxiliary="Banco Mercantil"))
        db.add(JournalEntryLineModel(entry_id=e1.id, account_id=capital.id, debit=0.00, credit=25000.00, auxiliary="Socios Fundadores"))

        # Asientos Daniel Castellano
        d_id = daniel.id if daniel else None
        e2 = JournalEntryModel(entry_number=2, entry_date=date(2024, 10, 9), concept="Adquisición de mobiliario y equipo de oficina", user_id=d_id)
        db.add(e2)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=e2.id, account_id=mobiliario.id, debit=2180.00, credit=0.00, auxiliary="Muebles Éxito C.A."))
        db.add(JournalEntryLineModel(entry_id=e2.id, account_id=banco.id, debit=0.00, credit=2180.00, auxiliary="Cheque #102"))

        e3 = JournalEntryModel(entry_number=3, entry_date=date(2024, 10, 12), concept="Venta de mercancía de contado Factura #0341", user_id=d_id)
        db.add(e3)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=e3.id, account_id=banco.id, debit=3400.00, credit=0.00, auxiliary="Cobranza Factura #0341"))
        db.add(JournalEntryLineModel(entry_id=e3.id, account_id=ventas.id, debit=0.00, credit=3400.00, auxiliary="Ventas al Contado"))

        e4 = JournalEntryModel(entry_number=4, entry_date=date(2024, 10, 14), concept="Pago de Fac. #402 por $1,250.00 mediante transferencia, descuento por pronto pago 2% ($25.00)", user_id=d_id)
        db.add(e4)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=e4.id, account_id=proveedores.id, debit=1250.00, credit=0.00, auxiliary="Nacional C.A."))
        db.add(JournalEntryLineModel(entry_id=e4.id, account_id=banco.id, debit=0.00, credit=1225.00, auxiliary="Cta. Cte. #0105"))
        db.add(JournalEntryLineModel(entry_id=e4.id, account_id=descuentos.id, debit=0.00, credit=25.00, auxiliary="Pronto pago 2%"))

        # Asiento Samuel Kostko (Adquisición de mobiliario)
        s_id = samuel.id if samuel else None
        if s_id:
            e5 = JournalEntryModel(entry_number=5, entry_date=date(2024, 10, 9), concept="Adquisición de mobiliario y equipo - Samuel Kostko", user_id=s_id)
            db.add(e5)
            db.flush()
            db.add(JournalEntryLineModel(entry_id=e5.id, account_id=mobiliario.id, debit=2180.00, credit=0.00, auxiliary="Samuel Mobiliario"))
            db.add(JournalEntryLineModel(entry_id=e5.id, account_id=banco.id, debit=0.00, credit=2180.00, auxiliary="Cheque #102"))

        db.commit()

    # 3. Seed Artículos e Inventario Kardex
    if db.query(ArticleModel).count() == 0:
        laptop = ArticleModel(
            sku="LAP-14-M3",
            name="Laptop Pro 14\" M3 Silicon",
            category_code="1.1.05.02",
            valuation_method=ValuationMethodEnum.PEPS,
            stock=142.00,
            current_unit_cost=845.00
        )
        db.add(laptop)
        db.flush()

        k_moves = [
            (date(2024, 10, 1), MovementTypeEnum.INVENTARIO_INICIAL, "Inventario Inicial", "Asiento", "#01", 80, 820.00, 65600.00, 80, 65600.00),
            (date(2024, 10, 5), MovementTypeEnum.ENTRADA, "Compra Factura #1089", "TecnoMayor C.A.", "", 100, 850.00, 85000.00, 180, 150600.00),
            (date(2024, 10, 11), MovementTypeEnum.SALIDA, "Venta Factura #0341", "Capa 01", "", 60, 820.00, 49200.00, 120, 101400.00),
            (date(2024, 10, 18), MovementTypeEnum.SALIDA, "Venta Factura #0355", "Capas 01 & 02", "", 38, 835.79, 31760.00, 82, 69640.00),
            (date(2024, 10, 24), MovementTypeEnum.ENTRADA, "Compra Factura #1120", "Distribuidora Global", "", 60, 860.00, 51600.00, 142, 119990.00),
        ]
        for m_date, m_type, det, ref_t, ref_d, qty, uc, tc, b_qty, b_tot in k_moves:
            db.add(KardexMovementModel(
                article_id=laptop.id,
                movement_date=m_date,
                movement_type=m_type,
                detail=det,
                reference_type=ref_t,
                reference_doc=ref_d,
                quantity=qty,
                unit_cost=uc,
                total_cost=tc,
                balance_quantity=b_qty,
                balance_total=b_tot
            ))
        db.commit()

    # 4. Seed Activos Fijos
    if db.query(FixedAssetModel).count() == 0:
        assets = [
            ("Mobiliario y Equipos de Oficina", "Cta. 1.2.01.01", "Escritorios ergonómicos y archivadores", date(2021, 5, 1), 14200.00, 120, 36, 118.33, 4260.00),
            ("Servidores y Equipos de Cómputo", "Cta. 1.2.01.02", "Servidores Dell Rack & Workstations", date(2022, 5, 1), 22800.00, 60, 24, 380.00, 9120.00),
            ("Vehículo de Reparto Utilitario", "Cta. 1.2.01.03", "Van de Distribución Logística", date(2020, 5, 1), 32000.00, 60, 48, 533.33, 25600.00),
            ("Maquinaria de Ensamblaje", "Cta. 1.2.01.04", "Línea de Sellado Neumático", date(2023, 2, 1), 18400.00, 120, 15, 153.33, 2300.00),
        ]
        for name, cta, spec, ad_date, cost, life_m, cons_m, dep_m, dep_ac in assets:
            db.add(FixedAssetModel(
                name=name,
                account_code=cta,
                specification=spec,
                acquisition_date=ad_date,
                acquisition_cost=cost,
                useful_life_months=life_m,
                consumed_months=cons_m,
                monthly_depreciation=dep_m,
                accrued_depreciation=dep_ac
            ))
        db.commit()

    # 5. Seed Caja Chica & Conciliación
    if db.query(PettyCashModel).count() == 0:
        db.add(PettyCashModel(
            account_code="1.1.01.01",
            assigned_fund=500.00,
            available_cash=380.00,
            custody_vouchers=120.00,
            pending_vouchers_count=3
        ))
        db.commit()

    if db.query(BankReconciliationItemModel).count() == 0:
        bank_rows = [
            (date(2024, 5, 2), "Depósito Clientes #104", 12400.00, "Depósito Clientes #104", 12400.00, "Pareado", True),
            (date(2024, 5, 8), "Pago Proveedor L-88", -4200.00, "Cheque #3041 Proveedor", -4200.00, "Pareado", True),
            (date(2024, 5, 15), "Transferencia Nómina", -8500.00, "Asiento Planilla Quincenal", -8500.00, "Pareado", True),
            (date(2024, 5, 21), "Cobro Factura #0341", 6200.00, "Ingreso Cobranzas", 6200.00, "Pareado", True),
            (date(2024, 5, 28), "Débito Comisión Mantenimiento", -45.00, "Gasto Bancario N/D #402", -45.00, "Pareado", True),
            (date(2024, 5, 30), "Depósito en Tránsito remesa", 1500.00, "Depósito Cierre Diario", 1500.00, "Conciliado temporal", True),
        ]
        for dt, b_conc, b_amt, l_conc, l_amt, st, mt in bank_rows:
            db.add(BankReconciliationItemModel(
                item_date=dt,
                bank_concept=b_conc,
                bank_amount=b_amt,
                ledger_concept=l_conc,
                ledger_amount=l_amt,
                status=st,
                is_matched=mt
            ))
        db.commit()
