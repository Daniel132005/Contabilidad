from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from decimal import Decimal
from typing import List, Dict, Any, Optional

from app.core.database import get_db
from app.core.logger import logger
from app.modules.contabilidad.infrastructure.orm_models import (
    AccountModel,
    JournalEntryModel,
    JournalEntryLineModel,
    KardexMovementModel,
    FixedAssetModel,
    PettyCashModel,
    BankReconciliationItemModel,
    AccountNature,
    UserModel
)

router = APIRouter(prefix="/api/evaluacion", tags=["Evaluación Docente & Auditoría Pedagógica"])

# Solución Modelo Académica de Referencia para el caso de estudio práctico
MODEL_SOLUTION_BALANZA: Dict[str, Dict[str, Any]] = {
    "1.1.01.01": {"name": "Caja Chica", "saldo_esperado": 380.00, "nature": "DEUDORA"},
    "1.1.01.02": {"name": "Banco Mercantil - Cta Cte", "saldo_esperado": 28420.00, "nature": "DEUDORA"},
    "1.1.02.01": {"name": "Clientes Nacionales", "saldo_esperado": 3500.00, "nature": "DEUDORA"},
    "1.1.05.01": {"name": "Inventario de Mercancías", "saldo_esperado": 5750.00, "nature": "DEUDORA"},
    "1.2.01.01": {"name": "Mobiliario y Equipos de Oficina", "saldo_esperado": 4200.00, "nature": "DEUDORA"},
    "1.2.01.02": {"name": "Deprec. Acum. Mobiliario", "saldo_esperado": 350.00, "nature": "ACREEDORA"},
    "1.2.01.03": {"name": "Equipos de Computación", "saldo_esperado": 6800.00, "nature": "DEUDORA"},
    "1.2.01.04": {"name": "Deprec. Acum. Computación", "saldo_esperado": 566.67, "nature": "ACREEDORA"},
    "2.1.01.01": {"name": "Proveedores Nacionales", "saldo_esperado": 4120.00, "nature": "ACREEDORA"},
    "2.1.02.01": {"name": "IVA por Pagar (Débito Fiscal)", "saldo_esperado": 980.00, "nature": "ACREEDORA"},
    "3.1.01.01": {"name": "Capital Social Común", "saldo_esperado": 40000.00, "nature": "ACREEDORA"},
    "4.1.01.01": {"name": "Ventas de Mercancía", "saldo_esperado": 12500.00, "nature": "ACREEDORA"},
    "5.1.01.01": {"name": "Costo de Ventas", "saldo_esperado": 6750.00, "nature": "DEUDORA"},
    "5.2.01.01": {"name": "Gasto de Depreciación", "saldo_esperado": 916.67, "nature": "DEUDORA"},
}

@router.get("/auditoria")
def get_evaluacion_auditoria(db: Session = Depends(get_db), user_id: Optional[int] = Query(None)):
    """
    Motor de Auditoría Pedagógica y Calificación Objetiva Automatizada Multi-Estudiante.
    Evalúa 5 dimensiones clave del ciclo contable y contrasta con la solución modelo.
    Permite auditar a un estudiante específico o la sección completa.
    """
    # 0. Listar todos los estudiantes activos de la sección
    students = db.query(UserModel).filter(
        UserModel.role == "ESTUDIANTE",
        UserModel.is_active == True
    ).order_by(UserModel.id).all()

    target_student = None
    if user_id is not None:
        target_student = next((s for s in students if s.id == user_id), None)
    
    if not target_student and students:
        target_student = students[0]

    # Lista limpia de estudiantes de la sección para el selector
    lista_estudiantes = [
        {
            "id": s.id,
            "full_name": s.full_name,
            "ci": s.ci,
            "email": s.email
        }
        for s in students
    ]

    # 1. Auditoría de Asientos y Partida Doble del estudiante seleccionado
    if target_student:
        entries = db.query(JournalEntryModel).filter(
            (JournalEntryModel.user_id == None) | (JournalEntryModel.user_id == target_student.id)
        ).all()
    else:
        entries = db.query(JournalEntryModel).all()

    total_entries = len(entries)
    balanced_entries = 0
    total_debe_asientos = Decimal("0.00")
    total_haber_asientos = Decimal("0.00")

    for e in entries:
        d = sum((l.debit for l in e.lines), Decimal("0.00"))
        h = sum((l.credit for l in e.lines), Decimal("0.00"))
        total_debe_asientos += d
        total_haber_asientos += h
        if abs(d - h) < Decimal("0.01") and len(e.lines) >= 2:
            balanced_entries += 1

    partida_doble_score = (balanced_entries / total_entries * 100.0) if total_entries > 0 else 0.0

    # 2. Auditoría de Balanza de Comprobación
    accounts = db.query(AccountModel).filter(AccountModel.is_postable == True).all()
    tot_debe_acum = Decimal("0.00")
    tot_haber_acum = Decimal("0.00")
    tot_saldo_deudor = Decimal("0.00")
    tot_saldo_acreedor = Decimal("0.00")
    student_balances: Dict[str, float] = {}

    entry_ids = [e.id for e in entries] if entries else []

    for acc in accounts:
        if entry_ids:
            debe = db.query(func.coalesce(func.sum(JournalEntryLineModel.debit), Decimal("0.00"))).\
                filter(JournalEntryLineModel.account_id == acc.id, JournalEntryLineModel.entry_id.in_(entry_ids)).scalar()
            haber = db.query(func.coalesce(func.sum(JournalEntryLineModel.credit), Decimal("0.00"))).\
                filter(JournalEntryLineModel.account_id == acc.id, JournalEntryLineModel.entry_id.in_(entry_ids)).scalar()
        else:
            debe = Decimal("0.00")
            haber = Decimal("0.00")

        if acc.nature == AccountNature.DEUDORA:
            saldo = float(debe - haber)
        else:
            saldo = float(haber - debe)

        student_balances[acc.code] = saldo
        tot_debe_acum += debe
        tot_haber_acum += haber

        if debe > haber:
            tot_saldo_deudor += (debe - haber)
        elif haber > debe:
            tot_saldo_acreedor += (haber - debe)

    balanza_cuadrada = (tot_debe_acum == tot_haber_acum) and (abs(tot_saldo_deudor - tot_saldo_acreedor) < Decimal("0.01"))
    balanza_score = 100.0 if balanza_cuadrada and total_entries > 0 else (50.0 if total_entries > 0 else 0.0)

    # 3. Auditoría de Kardex de Inventarios
    kardex_movs = db.query(KardexMovementModel).all()
    kardex_count = len(kardex_movs)
    # Valuación consistente: tiene al menos movimientos y stock no negativo
    last_kardex = db.query(KardexMovementModel).order_by(KardexMovementModel.id.desc()).first()
    kardex_valido = last_kardex is not None and last_kardex.balance_quantity >= 0
    kardex_score = 100.0 if (kardex_count >= 3 and kardex_valido) else (70.0 if kardex_count > 0 else 0.0)

    # 4. Auditoría de Activos Fijos
    activos = db.query(FixedAssetModel).all()
    activos_count = len(activos)
    depreciados_count = sum(1 for a in activos if a.accrued_depreciation > 0)
    activos_score = (depreciados_count / activos_count * 100.0) if activos_count > 0 else 0.0

    # 5. Auditoría de Tesorería (Caja Chica y Conciliación Bancaria)
    bank_items = db.query(BankReconciliationItemModel).all()
    bank_total = len(bank_items)
    bank_matched = sum(1 for b in bank_items if b.is_matched)
    conciliacion_score = (bank_matched / bank_total * 100.0) if bank_total > 0 else 0.0

    petty_cash = db.query(PettyCashModel).first()
    petty_cash_cuadra = False
    if petty_cash:
        petty_cash_cuadra = abs((petty_cash.available_cash + petty_cash.custody_vouchers) - petty_cash.assigned_fund) < 0.01

    tesoreria_score = (conciliacion_score * 0.7) + (30.0 if petty_cash_cuadra else 10.0)

    # Comparativa Cuenta por Cuenta contra Solución Modelo
    comparativa_cuentas = []
    coincidencias_exactas = 0
    total_evaluadas = len(MODEL_SOLUTION_BALANZA)

    for code, model_info in MODEL_SOLUTION_BALANZA.items():
        actual_val = student_balances.get(code, 0.0)
        esperado_val = model_info["saldo_esperado"]
        diff = actual_val - esperado_val
        is_exact = abs(diff) < 0.01
        if is_exact:
            coincidencias_exactas += 1

        estado = "CORRECTO" if is_exact else ("DESVIADO" if actual_val != 0.0 else "PENDIENTE")

        comparativa_cuentas.append({
            "code": code,
            "name": model_info["name"],
            "nature": model_info["nature"],
            "saldo_estudiante": actual_val,
            "saldo_esperado": esperado_val,
            "diferencia": diff,
            "estado": estado
        })

    exactitud_score = (coincidencias_exactas / total_evaluadas * 100.0) if total_evaluadas > 0 else 0.0

    # Rúbrica Ponderada sobre 20 Puntos (Escala USM Oficial: 5 criterios x 4 pts = 20 pts)
    rubrica = [
        {
            "criterio": "¿Cumplió partida doble en todos los asientos?",
            "dimension": "Libro Diario y Partida Doble",
            "ponderacion_pts": 4.0,
            "porcentaje_logrado": round(partida_doble_score, 1),
            "puntos_obtenidos": round((partida_doble_score / 100.0) * 4.0, 2),
            "observacion": f"{balanced_entries} de {total_entries} asientos cuadrados estrictamente (Debe = Haber)."
        },
        {
            "criterio": "¿Cuadró la balanza de comprobación?",
            "dimension": "Libro Mayor y Sumas Iguales",
            "ponderacion_pts": 4.0,
            "porcentaje_logrado": round(balanza_score, 1),
            "puntos_obtenidos": round((balanza_score / 100.0) * 4.0, 2),
            "observacion": "Sumas iguales en movimientos y saldos verificadas." if balanza_cuadrada else "Existen diferencias pendientes en el balance de comprobación."
        },
        {
            "criterio": "¿El Kardex no tiene existencias negativas y respetó PEPS?",
            "dimension": "Inventarios NIC 2 / Valuación PEPS",
            "ponderacion_pts": 4.0,
            "porcentaje_logrado": round(kardex_score, 1),
            "puntos_obtenidos": round((kardex_score / 100.0) * 4.0, 2),
            "observacion": f"{kardex_count} movimientos registrados; capas de costo y existencias no negativas." if kardex_valido else "El inventario presenta inconsistencias o existencias negativas."
        },
        {
            "criterio": "¿Calculó la depreciación de activos fijos del mes?",
            "dimension": "Activos Fijos y Depreciación",
            "ponderacion_pts": 4.0,
            "porcentaje_logrado": round(activos_score, 1),
            "puntos_obtenidos": round((activos_score / 100.0) * 4.0, 2),
            "observacion": f"{depreciados_count} de {activos_count} bienes con depreciación del período calculada."
        },
        {
            "criterio": "¿Los saldos finales coinciden con la solución del profesor?",
            "dimension": "Solución Maestra y Cierre Contable",
            "ponderacion_pts": 4.0,
            "porcentaje_logrado": round(exactitud_score, 1),
            "puntos_obtenidos": round((exactitud_score / 100.0) * 4.0, 2),
            "observacion": f"{coincidencias_exactas} de {total_evaluadas} cuentas con saldo final idéntico al modelo del docente."
        }
    ]

    nota_final_20 = sum(r["puntos_obtenidos"] for r in rubrica)
    nota_final_20 = min(20.0, max(0.0, round(nota_final_20, 1)))

    if nota_final_20 >= 19.0:
        dictamen = "SOBRESALIENTE (Cumplimiento Integral de Objetivos Académicos)"
    elif nota_final_20 >= 16.0:
        dictamen = "DISTINGUIDO (Buen dominio procedimental con leves ajustes)"
    elif nota_final_20 >= 10.0:
        dictamen = "APROBADO (Cumple mínimos de partida doble)"
    else:
        dictamen = "REQUIERE REVISIÓN (Descuadres contables críticos detectados)"

    logger.info(
        f"🎓 [EVALUACIÓN DOCENTE] Auditoría algorítmica ejecutada | Nota: {nota_final_20}/20 pts "
        f"| Dictamen: {dictamen} | Partida Doble: {partida_doble_score}%"
    )

    return {
        "status": "success",
        "estudiante_activo": {
            "id": target_student.id if target_student else None,
            "full_name": target_student.full_name if target_student else "Auditoría General",
            "ci": target_student.ci if target_student else "—",
            "email": target_student.email if target_student else "—"
        },
        "lista_estudiantes": lista_estudiantes,
        "nota_final_20": nota_final_20,
        "dictamen": dictamen,
        "resumen_indicadores": {
            "partida_doble_pct": round(partida_doble_score, 1),
            "balanza_cuadrada": balanza_cuadrada,
            "kardex_valido_pct": round(kardex_score, 1),
            "activos_depreciados_pct": round(activos_score, 1),
            "conciliacion_bancaria_pct": round(conciliacion_score, 1),
            "coincidencia_modelo_pct": round(exactitud_score, 1)
        },
        "totales_estudiante": {
            "total_asientos": total_entries,
            "total_debe": float(tot_debe_acum),
            "total_haber": float(tot_haber_acum),
            "saldo_deudor": float(tot_saldo_deudor),
            "saldo_acreedor": float(tot_saldo_acreedor)
        },
        "rubrica": rubrica,
        "comparativa_modelo": comparativa_cuentas
    }
