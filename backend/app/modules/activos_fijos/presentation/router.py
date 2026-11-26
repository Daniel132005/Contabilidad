from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from decimal import Decimal
from datetime import datetime

from app.core.database import get_db
from app.core.logger import logger
from app.modules.contabilidad.infrastructure.orm_models import (
    FixedAssetModel,
    JournalEntryModel,
    JournalEntryLineModel,
    AccountModel
)

router = APIRouter(prefix="/api/activos-fijos", tags=["Activos Fijos & Depreciación"])

# 13. GET /api/activos-fijos
@router.get("")
def get_fixed_assets(db: Session = Depends(get_db)):
    assets = db.query(FixedAssetModel).all()
    result = []
    tot_costo = Decimal("0.00")
    tot_dep_mensual = Decimal("0.00")
    tot_dep_acum = Decimal("0.00")
    tot_vnl = Decimal("0.00")

    for a in assets:
        cost = a.acquisition_cost
        dep_ac = a.accrued_depreciation
        vnl = cost - dep_ac
        tot_costo += cost
        tot_dep_mensual += a.monthly_depreciation
        tot_dep_acum += dep_ac
        tot_vnl += vnl

        result.append({
            "id": a.id,
            "name": a.name,
            "account_code": a.account_code,
            "specification": a.specification,
            "acquisition_cost": float(cost),
            "consumed_months": a.consumed_months,
            "total_months": a.useful_life_months,
            "percent_consumed": round((a.consumed_months / a.useful_life_months) * 100, 1) if a.useful_life_months else 0,
            "monthly_depreciation": float(a.monthly_depreciation),
            "accrued_depreciation": float(dep_ac),
            "net_book_value": float(vnl)
        })

    return {
        "kpis": {
            "costo_adquisicion_total": float(tot_costo),
            "depreciacion_acumulada": float(tot_dep_acum),
            "porcentaje_depreciado": round(float((tot_dep_acum / tot_costo) * 100), 1) if tot_costo > 0 else 0,
            "valor_neto_en_libros": float(tot_vnl)
        },
        "assets": result,
        "totales": {
            "costo_total": float(tot_costo),
            "activos_count": len(assets),
            "depreciacion_mensual_total": float(tot_dep_mensual),
            "depreciacion_acumulada_total": float(tot_dep_acum),
            "vnl_total": float(tot_vnl)
        }
    }

# 14. POST /api/activos-fijos/depreciar
@router.post("/depreciar")
def deprecate_period(db: Session = Depends(get_db)):
    assets = db.query(FixedAssetModel).filter(FixedAssetModel.consumed_months < FixedAssetModel.useful_life_months).all()
    if not assets:
        return {"status": "info", "message": "Todos los activos fijos están totalmente depreciados."}

    total_dep_periodo = Decimal("0.00")
    for a in assets:
        a.consumed_months += 1
        a.accrued_depreciation += a.monthly_depreciation
        total_dep_periodo += a.monthly_depreciation
        db.add(a)

    # Autogenerar Asiento de Depreciación en Libro Diario
    # Debe: 5.2.01.01 Gastos Operativos y Deprec.
    # Haber: 1.2.01.99 Depreciación Acumulada Mobiliario (-)
    cta_gasto = db.query(AccountModel).filter(AccountModel.code == "5.2.01.01").first()
    cta_reguladora = db.query(AccountModel).filter(AccountModel.code == "1.2.01.99").first()

    last_entry = db.query(JournalEntryModel).order_by(JournalEntryModel.entry_number.desc()).first()
    next_num = (last_entry.entry_number + 1) if last_entry else 1

    entry = JournalEntryModel(
        entry_number=next_num,
        entry_date=datetime.now().date(),
        concept=f"Asiento mensual de depreciación de activos fijos ({len(assets)} activos)"
    )
    db.add(entry)
    db.flush()

    db.add(JournalEntryLineModel(entry_id=entry.id, account_id=cta_gasto.id, debit=total_dep_periodo, credit=0.00, auxiliary="Gasto Depreciación"))
    db.add(JournalEntryLineModel(entry_id=entry.id, account_id=cta_reguladora.id, debit=0.00, credit=total_dep_periodo, auxiliary="Deprec. Acumulada"))

    db.commit()
    logger.info(
        f"🏢 [ACTIVOS FIJOS] Depreciación de período ejecutada (NIC 16) | "
        f"Gasto reconocido: ${total_dep_periodo} | Asiento #{entry.entry_number} autogenerado en Diario"
    )
    return {
        "status": "success",
        "depreciated_assets": len(assets),
        "total_depreciado": float(total_dep_periodo),
        "asiento_generado": entry.entry_number
    }
