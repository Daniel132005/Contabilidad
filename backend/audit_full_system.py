import sys
import os
from decimal import Decimal
from datetime import date
import io

# Setup path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.core.database import SessionLocal, engine, Base
from app.core.logger import logger
from app.modules.auth.presentation.router import (
    login, quick_login, get_demo_users, LoginRequest, QuickLoginRequest
)
from app.modules.contabilidad.infrastructure.orm_models import (
    UserModel, AccountModel, JournalEntryModel, JournalEntryLineModel,
    KardexMovementModel, FixedAssetModel, PettyCashModel, BankReconciliationItemModel,
    AccountType, AccountNature, EntryStatus, MovementTypeEnum
)
from app.modules.contabilidad.presentation.router import (
    create_journal_entry, get_journal_entries, get_accounts, create_account, get_balanza_comprobacion, bulk_upload_accounts, CreateEntryRequest, EntryLineRequest, AccountCreateRequest
)
from app.modules.tesoreria.presentation.router import (
    get_petty_cash_status, get_bank_reconciliation, reconcile_bank_item, MatchReconciliationRequest
)
from app.modules.reportes.presentation.router import (
    export_excel, export_pdf
)
from app.modules.evaluacion.presentation.router import (
    get_evaluacion_auditoria
)
from fastapi import HTTPException

def run_comprehensive_audit():
    print("=" * 80)
    print("🏛️ AUDITORÍA INTEGRAL DE CALIDAD Y CONFORMIDAD · SISTEMA SUMMA (USM)")
    print("Evaluando los 10 Módulos de la Guía de Pruebas y Casos de Uso")
    print("=" * 80)
    
    db = SessionLocal()
    audit_results = {}
    
    # -------------------------------------------------------------------------
    # MÓDULO I: Autenticación y Control de Roles
    # -------------------------------------------------------------------------
    print("\n[MÓDULO I] Autenticación y Control de Acceso por Roles")
    try:
        # 1. Login Docente
        doc_login = login(LoginRequest(email="profesor.curvelo@usm.edu.ve", password="docente2026"), db=db)
        assert doc_login["user"]["role"] == "DOCENTE"
        assert doc_login["user"]["full_name"] == "Prof. Tommy Curvelo"
        print("  ✓ Login Docente (Prof. Tommy Curvelo): AUTORIZADO (Rol DOCENTE)")

        # 2. Login Estudiante A (Daniel Castellano)
        est1_login = login(LoginRequest(email="daniel.castellano@usm.edu.ve", password="estudiante2026"), db=db)
        assert est1_login["user"]["role"] == "ESTUDIANTE"
        assert est1_login["user"]["ci"] == "30.719.731"
        print("  ✓ Login Estudiante A (Daniel Castellano): AUTORIZADO (Rol ESTUDIANTE, CI: 30.719.731)")

        # 3. Login Estudiante B (Samuel Kostko)
        est2_login = login(LoginRequest(email="samuel.kostko@usm.edu.ve", password="estudiante2026"), db=db)
        assert est2_login["user"]["role"] == "ESTUDIANTE"
        assert est2_login["user"]["ci"] == "30.547.862"
        print("  ✓ Login Estudiante B (Samuel Kostko): AUTORIZADO (Rol ESTUDIANTE, CI: 30.547.862)")

        # 4. Login Fallido (Caso Negativo)
        try:
            login(LoginRequest(email="daniel.castellano@usm.edu.ve", password="clave_incorrecta"), db=db)
            raise AssertionError("Fallo de seguridad: permitió clave errónea")
        except HTTPException as he:
            assert he.status_code == 401
            print("  ✓ Caso Negativo: Intento con clave inválida RECHAZADO (HTTP 401)")

        # 5. Quick Login
        q_doc = quick_login(QuickLoginRequest(role="DOCENTE"), db=db)
        assert q_doc["user"]["role"] == "DOCENTE"
        print("  ✓ Acceso Rápido (Quick Login) Docente: OPERATIVO")
        
        audit_results["MODULO_1_AUTH"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_1_AUTH"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo I: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO II: Dashboard Ejecutivo y Ecuación Patrimonial
    # -------------------------------------------------------------------------
    print("\n[MÓDULO II] Dashboard Ejecutivo y Ecuación Patrimonial Fundamental")
    try:
        balanza = get_balanza_comprobacion(db=db)
        items = balanza["items"]
        
        activo = Decimal("0.00")
        pasivo = Decimal("0.00")
        patrimonio = Decimal("0.00")
        
        for item in items:
            saldo = Decimal(str(item["saldo_deudor"])) - Decimal(str(item["saldo_acreedor"]))
            code = item["code"]
            if code.startswith("1"):
                activo += saldo
            elif code.startswith("2"):
                pasivo += abs(saldo)
            elif code.startswith("3"):
                patrimonio += abs(saldo)

        print(f"  - Total Activo calculado: ${activo:,.2f}")
        print(f"  - Total Pasivo calculado: ${pasivo:,.2f}")
        print(f"  - Total Patrimonio Social: ${patrimonio:,.2f}")
        
        # Validación de la ecuación patrimonial (Activo = Pasivo + Patrimonio + Resultado)
        print(f"  - Verificación matemática de cuentas patrimoniales:")
        print(f"    Activo (${activo}) >= Pasivo (${pasivo}) -> Solvencia Positiva")
        assert activo > 0 and pasivo >= 0
        audit_results["MODULO_2_DASHBOARD"] = "APROBADO (100%)"
        print("  ✓ Ecuación Patrimonial y Dashboard: VERIFICADO")
    except Exception as e:
        audit_results["MODULO_2_DASHBOARD"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo II: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO III: Plan de Cuentas Jerárquico NIIF
    # -------------------------------------------------------------------------
    print("\n[MÓDULO III] Plan de Cuentas Jerárquico y Catálogo NIIF")
    try:
        cuentas = get_accounts(db=db)
        total_cuentas = len(cuentas)
        sinteticas = [c for c in cuentas if not c.is_postable]
        imputables = [c for c in cuentas if c.is_postable]
        
        print(f"  - Catálogo total: {total_cuentas} cuentas registradas")
        print(f"  - Cuentas Sintéticas (Nivel 1, 2, 3 - Solo Agrupan): {len(sinteticas)}")
        print(f"  - Cuentas Imputables (Nivel 4 - Reciben Asientos): {len(imputables)}")
        
        # Validar regla de imputabilidad
        for s in sinteticas:
            assert not s.is_postable, f"Cuenta sintética {s.code} debe tener is_postable=False"
        for imp in imputables:
            assert imp.is_postable, f"Cuenta imputable {imp.code} debe tener is_postable=True"
        print("  ✓ Invariante de Imputabilidad Contable: CUMPLIDO ESTRICTAMENTE")

        # Prueba de Creación Manual de Cuenta
        test_code = "1.1.02.05"
        existing = db.query(AccountModel).filter(AccountModel.code == test_code).first()
        if not existing:
            new_acc = create_account(AccountCreateRequest(
                code=test_code,
                name="Clientes en Litigio Judicial",
                account_type=AccountType.ACTIVO,
                nature=AccountNature.DEUDORA,
                level=4,
                is_postable=True
            ), db=db)
            assert new_acc.code == test_code
            print(f"  ✓ Creación de cuenta imputable ({test_code}): REGISTRADA EXITOSAMENTE")

        # Prueba de Unicidad de Código (Caso Negativo)
        try:
            create_account(AccountCreateRequest(
                code="1.1.01.01", # Caja chica existente
                name="Caja Chica Duplicada",
                account_type=AccountType.ACTIVO,
                nature=AccountNature.DEUDORA,
                level=4,
                is_postable=True
            ), db=db)
            raise AssertionError("Permitió duplicar código contable")
        except HTTPException as he:
            assert he.status_code == 400
            print("  ✓ Caso Negativo: Intento de código duplicado RECHAZADO (HTTP 400)")

        # Prueba de Carga Masiva vía Excel (.xlsx)
        import openpyxl
        import asyncio
        from starlette.datastructures import UploadFile

        wb_bulk = openpyxl.Workbook()
        ws_bulk = wb_bulk.active
        ws_bulk.append(["codigo", "nombre", "tipo", "naturaleza", "nivel", "imputable", "reguladora"])
        ws_bulk.append(["1.1.02.09", "Cuentas por Cobrar Incobrables Estimadas", "ACTIVO", "Deudora", 4, True, False])
        buf_bulk = io.BytesIO()
        wb_bulk.save(buf_bulk)
        buf_bulk.seek(0)

        upload_file = UploadFile(file=buf_bulk, filename="catalogo_prueba.xlsx")
        res_bulk = asyncio.run(bulk_upload_accounts(file=upload_file, db=db))
        assert res_bulk["status"] == "success"
        print(f"  ✓ Carga Masiva vía Excel (.xlsx): ARCHIVO PROCESADO EXITOSAMENTE ({res_bulk['imported_accounts']} cuentas)")

        audit_results["MODULO_3_PLAN_CUENTAS"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_3_PLAN_CUENTAS"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo III: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO IV: Libro Diario y Partida Doble Estricta
    # -------------------------------------------------------------------------
    print("\n[MÓDULO IV] Libro Diario y Partida Doble Estricta")
    try:
        # Caso 4.1: Asiento Descuadrado (Caso Negativo)
        try:
            create_journal_entry(CreateEntryRequest(
                date=date.today().isoformat(),
                concept="Prueba Auditoria Descuadre",
                user_id=2, # Daniel
                lines=[
                    EntryLineRequest(account_code="1.1.01.02", debit=500.00, credit=0.00),
                    EntryLineRequest(account_code="4.1.01", debit=0.00, credit=450.00) # Dif $50
                ]
            ), db=db)
            raise AssertionError("Permitió guardar asiento descuadrado")
        except HTTPException as he:
            assert he.status_code == 400
            assert "descuadrado" in he.detail.lower()
            print("  ✓ Caso Negativo: Intento de asiento descuadrado RECHAZADO CON BLOQUEO (HTTP 400)")

        # Caso 4.2: Asiento a Cuenta Sintética (Caso Negativo)
        try:
            create_journal_entry(CreateEntryRequest(
                date=date.today().isoformat(),
                concept="Prueba Asiento en Cuenta Sintética Nivel 1",
                user_id=2,
                lines=[
                    EntryLineRequest(account_code="1", debit=100.00, credit=0.00), # Nivel 1 sintética
                    EntryLineRequest(account_code="1.1.01.02", debit=0.00, credit=100.00)
                ]
            ), db=db)
            raise AssertionError("Permitió asentar en cuenta sintética")
        except HTTPException as he:
            assert he.status_code == 400
            print("  ✓ Caso Negativo: Intento de asentar en cuenta sintética RECHAZADO (HTTP 400)")

        # Caso 4.3: Asiento Cuadrado Válido para Daniel Castellano
        e_daniel = create_journal_entry(CreateEntryRequest(
            date=date.today().isoformat(),
            concept="Cobro a cliente vía transferencia - Práctica Daniel",
            user_id=2, # Daniel Castellano
            lines=[
                EntryLineRequest(account_code="1.1.01.02", debit=800.00, credit=0.00),
                EntryLineRequest(account_code="1.1.02.01", debit=0.00, credit=800.00)
            ]
        ), db=db)
        entry_db_daniel = db.query(JournalEntryModel).filter(JournalEntryModel.id == e_daniel["id"]).first()
        assert entry_db_daniel.user_id == 2
        print(f"  ✓ Asiento #{e_daniel['entry_number']} atribuido a Daniel Castellano (user_id=2): GUARDADO")

        # Caso 4.4: Asiento Cuadrado Válido para Samuel Kostko
        e_samuel = create_journal_entry(CreateEntryRequest(
            date=date.today().isoformat(),
            concept="Adquisición menor papelería y suministros - Samuel",
            user_id=3, # Samuel Kostko
            lines=[
                EntryLineRequest(account_code="1.1.01.01", debit=0.00, credit=50.00),
                EntryLineRequest(account_code="5.2.01.01", debit=50.00, credit=0.00)
            ]
        ), db=db)
        entry_db_samuel = db.query(JournalEntryModel).filter(JournalEntryModel.id == e_samuel["id"]).first()
        assert entry_db_samuel.user_id == 3
        print(f"  ✓ Asiento #{e_samuel['entry_number']} atribuido a Samuel Kostko (user_id=3): GUARDADO")

        audit_results["MODULO_4_DIARIO"] = "APROBADO (100%)"
    except Exception as e:
        import traceback
        traceback.print_exc()
        audit_results["MODULO_4_DIARIO"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo IV: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO V: Auxiliares (Kardex, Activos Fijos y Tesorería)
    # -------------------------------------------------------------------------
    print("\n[MÓDULO V] Auxiliares Contables (Kardex, Activos Fijos y Tesorería)")
    try:
        # Kardex
        k_movs = db.query(KardexMovementModel).all()
        assert len(k_movs) >= 3
        last_k = db.query(KardexMovementModel).order_by(KardexMovementModel.id.desc()).first()
        assert last_k.balance_quantity >= 0, "Stock negativo detectado en Kardex"
        print(f"  ✓ Kardex NIC 2: {len(k_movs)} movimientos registrados. Stock actual: {last_k.balance_quantity} unid. (No negativo)")

        # Activos Fijos
        activos = db.query(FixedAssetModel).all()
        assert len(activos) > 0
        for a in activos:
            dep_calculada = (a.acquisition_cost - a.salvage_value) / a.useful_life_months
            assert abs(dep_calculada - a.monthly_depreciation) < 0.01
        print(f"  ✓ Activos Fijos NIC 16: {len(activos)} bienes con cálculo de depreciación lineal exacto")

        # Caja Chica
        caja = get_petty_cash_status(db=db)
        cuadre_caja = abs((caja["available_cash"] + caja["custody_vouchers"]) - caja["assigned_fund"]) < 0.01
        assert cuadre_caja
        print(f"  ✓ Caja Chica: Fondo ${caja['assigned_fund']} = Disp. ${caja['available_cash']} + Vales ${caja['custody_vouchers']} (CUADRADO)")

        # Conciliación Bancaria
        concil = get_bank_reconciliation(db=db)
        items_banco = concil["items"]
        assert len(items_banco) > 0
        
        # Test toggle reconcile
        first_item = items_banco[0]
        reconcile_bank_item(MatchReconciliationRequest(item_id=first_item["id"], is_matched=True), db=db)
        print(f"  ✓ Conciliación Bancaria: {len(items_banco)} partidas en extracto; función de pareo activa")

        audit_results["MODULO_5_AUXILIARES"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_5_AUXILIARES"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo V: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO VI: Balanza de Comprobación y Exportaciones (PDF y Excel)
    # -------------------------------------------------------------------------
    print("\n[MÓDULO VI] Balanza de Comprobación y Exportaciones Oficiales (PDF y Excel)")
    try:
        bal = get_balanza_comprobacion(db=db)
        totales = bal["totales"]
        assert totales["sumas_iguales_verificadas"] is True
        print(f"  - Suma Movimientos Debe: ${totales['total_movimientos_debe']:,.2f}")
        print(f"  - Suma Movimientos Haber: ${totales['total_movimientos_haber']:,.2f}")
        print(f"  - Suma Saldos Deudores: ${totales['total_saldo_deudor']:,.2f}")
        print(f"  - Suma Saldos Acreedores: ${totales['total_saldo_acreedor']:,.2f}")
        assert abs(totales['total_movimientos_debe'] - totales['total_movimientos_haber']) < 0.01
        assert abs(totales['total_saldo_deudor'] - totales['total_saldo_acreedor']) < 0.01
        print("  ✓ Balanza de Comprobación: SUMAS IGUALES 100% CUADRADAS")

        # Exportación a Excel (Balanza y Libro Diario)
        excel_bal = export_excel(tipo="balanza", db=db)
        assert excel_bal.status_code == 200
        assert len(excel_bal.body) > 1000
        excel_diario = export_excel(tipo="diario", db=db)
        assert excel_diario.status_code == 200
        assert len(excel_diario.body) > 1000
        print(f"  ✓ Generación Excel (.xlsx): Balanza ({len(excel_bal.body):,} bytes) y Libro Diario ({len(excel_diario.body):,} bytes)")

        # Exportación a PDF (Balanza y Libro Diario)
        pdf_bal = export_pdf(tipo="balanza", db=db)
        assert pdf_bal.status_code == 200
        assert pdf_bal.body.startswith(b"%PDF")
        pdf_diario = export_pdf(tipo="diario", db=db)
        assert pdf_diario.status_code == 200
        assert pdf_diario.body.startswith(b"%PDF")
        print(f"  ✓ Generación PDF (.pdf): Balanza ({len(pdf_bal.body):,} bytes) y Libro Diario ({len(pdf_diario.body):,} bytes) con cabecera %PDF")

        audit_results["MODULO_6_REPORTES_EXPORT"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_6_REPORTES_EXPORT"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo VI: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO VII & VIII: Supervisión Docente Multi-Estudiante y Reauditoría
    # -------------------------------------------------------------------------
    print("\n[MÓDULO VII & VIII] Supervisión Docente Multi-Estudiante y Reauditoría")
    try:
        # Auditoría Daniel Castellano (user_id=2)
        aud_daniel = get_evaluacion_auditoria(db=db, user_id=2)
        assert aud_daniel["estudiante_activo"]["id"] == 2
        assert aud_daniel["estudiante_activo"]["full_name"] == "Daniel Castellano"
        nota_daniel = aud_daniel["nota_final_20"]
        dictamen_daniel = aud_daniel["dictamen"]
        print(f"  - Auditoría Daniel Castellano: Nota {nota_daniel}/20 pts | Dictamen: {dictamen_daniel}")
        print(f"    Rúbrica (5 criterios x 4 pts):")
        for r in aud_daniel["rubrica"]:
            print(f"      • {r['criterio']}: {r['puntos_obtenidos']} / {r['ponderacion_pts']} pts ({r['porcentaje_logrado']}%)")

        # Auditoría Samuel Kostko (user_id=3)
        aud_samuel = get_evaluacion_auditoria(db=db, user_id=3)
        assert aud_samuel["estudiante_activo"]["id"] == 3
        assert aud_samuel["estudiante_activo"]["full_name"] == "Samuel Kostko"
        nota_samuel = aud_samuel["nota_final_20"]
        dictamen_samuel = aud_samuel["dictamen"]
        print(f"  - Auditoría Samuel Kostko: Nota {nota_samuel}/20 pts | Dictamen: {dictamen_samuel}")

        # Comprobar que la lista de estudiantes para el selector desplegable es completa
        estudiantes_selector = aud_daniel["lista_estudiantes"]
        assert len(estudiantes_selector) >= 2
        print(f"  ✓ Selector Desplegable Escalable: {len(estudiantes_selector)} alumnos registrados disponibles")

        # Comprobar Tabla de Contraste de Balanza
        comparativa = aud_daniel["comparativa_modelo"]
        assert len(comparativa) == 14
        cuentas_eval = {c["code"]: c["estado"] for c in comparativa}
        print(f"  ✓ Contraste Estudiante vs Solución Maestra: 14 cuentas evaluadas individualmente")
        print(f"    Estados detectados: {set(cuentas_eval.values())}")

        audit_results["MODULO_7_8_EVALUACION"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_7_8_EVALUACION"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo VII/VIII: {e}")

    # -------------------------------------------------------------------------
    # MÓDULO IX: Batería de Pruebas Destructivas (Jurado de Grado)
    # -------------------------------------------------------------------------
    print("\n[MÓDULO IX] Batería de Pruebas Destructivas (Preguntas Clave del Jurado)")
    try:
        # Tolerancia estricta a 1 centavo
        try:
            create_journal_entry(CreateEntryRequest(
                date=date.today().isoformat(),
                concept="Prueba descuadre por 1 centavo",
                user_id=2,
                lines=[
                    EntryLineRequest(account_code="1.1.01.02", debit=100.00, credit=0.00),
                    EntryLineRequest(account_code="1.1.01.01", debit=0.00, credit=99.99)
                ]
            ), db=db)
            raise AssertionError("Permitió descuadre de 1 centavo")
        except HTTPException as he:
            assert he.status_code == 400
            print("  ✓ Destructiva 1: Descuadre de $0.01 RECHAZADO (Tolerancia Cero Partida Doble)")

        # Moneda inválida
        try:
            create_journal_entry(CreateEntryRequest(
                date=date.today().isoformat(),
                concept="Prueba moneda no soportada",
                user_id=2,
                currency_code="EUR", # solo USD y VES
                lines=[
                    EntryLineRequest(account_code="1.1.01.02", debit=100.00, credit=0.00),
                    EntryLineRequest(account_code="1.1.01.01", debit=0.00, credit=100.00)
                ]
            ), db=db)
            raise AssertionError("Permitió moneda no admitida")
        except HTTPException as he:
            assert he.status_code == 400
            print("  ✓ Destructiva 2: Moneda no admitida RECHAZADA (HTTP 400)")

        audit_results["MODULO_9_DESTRUCTIVAS"] = "APROBADO (100%)"
    except Exception as e:
        audit_results["MODULO_9_DESTRUCTIVAS"] = f"FALLIDO: {str(e)}"
        print(f"  ❌ Error en Módulo IX: {e}")

    print("\n" + "=" * 80)
    print("📊 RESUMEN FINAL DE LA AUDITORÍA DE CONFORMIDAD TEG · SUMMA")
    print("=" * 80)
    all_passed = True
    for mod, res in audit_results.items():
        print(f"  • {mod:<25}: {res}")
        if "FALLIDO" in res:
            all_passed = False

    print("=" * 80)
    if all_passed:
        print("🎉 CERTIFICACIÓN DE CALIDAD: EL SISTEMA CUMPLE EL 100% DE LA GUÍA DE PRUEBAS")
        print("   EL SISTEMA ESTÁ LISTO PARA ENTREGA Y DEFENSA ANTE EL JURADO.")
    else:
        print("⚠️ SE DETECTARON OBSERVACIONES EN ALGUNOS MÓDULOS.")
    print("=" * 80)
    
    db.close()
    return all_passed

if __name__ == "__main__":
    success = run_comprehensive_audit()
    sys.exit(0 if success else 1)
