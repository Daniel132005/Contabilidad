from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.core.logger import logger
from app.modules.contabilidad.infrastructure.orm_models import (
    PettyCashModel,
    BankReconciliationItemModel
)

router = APIRouter(prefix="/api", tags=["Tesorería (Caja Chica & Bancos)"])

class MatchReconciliationRequest(BaseModel):
    item_id: int
    is_matched: bool

# 15. GET /api/caja-chica/estado
@router.get("/caja-chica/estado")
def get_petty_cash_status(db: Session = Depends(get_db)):
    box = db.query(PettyCashModel).first()
    if not box:
        box = PettyCashModel(account_code="1.1.01.01", assigned_fund=500.00, available_cash=380.00, custody_vouchers=120.00, pending_vouchers_count=3)
        db.add(box)
        db.commit()

    percent_available = round(float((box.available_cash / box.assigned_fund) * 100), 1) if box.assigned_fund > 0 else 0
    return {
        "account_code": box.account_code,
        "assigned_fund": float(box.assigned_fund),
        "available_cash": float(box.available_cash),
        "custody_vouchers": float(box.custody_vouchers),
        "liquidity_percentage": percent_available,
        "pending_vouchers_count": box.pending_vouchers_count
    }

# 16. POST /api/bancos/conciliar
@router.post("/bancos/conciliar")
def reconcile_bank_item(payload: MatchReconciliationRequest, db: Session = Depends(get_db)):
    item = db.query(BankReconciliationItemModel).filter(BankReconciliationItemModel.id == payload.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Partida de conciliación no encontrada")

    item.is_matched = payload.is_matched
    item.status = "Pareado" if payload.is_matched else "Pendiente de conciliación"
    db.commit()
    logger.info(f"🏦 [TESORERÍA] Partida #{item.id} ('{item.bank_concept}') actualizada -> {item.status}")
    return {"status": "success", "item_id": item.id, "current_status": item.status}

@router.get("/bancos/conciliacion")
def get_bank_reconciliation(db: Session = Depends(get_db)):
    items = db.query(BankReconciliationItemModel).order_by(BankReconciliationItemModel.item_date.asc()).all()
    tot_banco = sum((Decimal(str(i.bank_amount)) for i in items), Decimal("0.00"))
    tot_libros = sum((Decimal(str(i.ledger_amount)) for i in items if i.ledger_amount is not None), Decimal("0.00"))

    rows = []
    for i in items:
        rows.append({
            "id": i.id,
            "date": i.item_date.strftime("%d %b"),
            "bank_concept": i.bank_concept,
            "bank_amount": float(i.bank_amount),
            "ledger_concept": i.ledger_concept,
            "ledger_amount": float(i.ledger_amount) if i.ledger_amount is not None else None,
            "status": i.status,
            "is_matched": i.is_matched
        })

    return {
        "items": rows,
        "saldo_banco": float(tot_banco),
        "saldo_libros": float(tot_libros),
        "diferencia": round(float(tot_banco - tot_libros), 2),
        "conciliado_100": abs(tot_banco - tot_libros) < 0.01
    }
