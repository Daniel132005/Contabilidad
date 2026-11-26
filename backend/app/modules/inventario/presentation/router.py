from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel

from app.core.database import get_db
from app.core.logger import logger
from app.modules.contabilidad.infrastructure.orm_models import (
    ArticleModel,
    KardexMovementModel,
    MovementTypeEnum,
    ValuationMethodEnum,
    JournalEntryModel,
    JournalEntryLineModel,
    AccountModel
)

router = APIRouter(prefix="/api/inventario", tags=["Inventarios & Costos (Kardex)"])

class ArticleResponse(BaseModel):
    id: int
    sku: str
    name: str
    category_code: str
    valuation_method: str
    stock: float
    current_unit_cost: float

    class Config:
        from_attributes = True

class MovementCreateRequest(BaseModel):
    article_id: int
    date: str
    movement_type: MovementTypeEnum
    detail: str
    reference_type: Optional[str] = None
    reference_doc: Optional[str] = None
    quantity: float
    unit_cost: Optional[float] = None

# 10. GET /api/inventario/articulos
@router.get("/articulos", response_model=List[ArticleResponse])
def get_articles(db: Session = Depends(get_db)):
    return db.query(ArticleModel).all()

# 11. GET /api/inventario/kardex/{article_id}
@router.get("/kardex/{article_id}")
def get_kardex(
    article_id: int,
    metodo: Optional[ValuationMethodEnum] = Query(None, description="PEPS, UEPS o PROMEDIO"),
    db: Session = Depends(get_db)
):
    article = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Artículo no encontrado")

    active_method = metodo or article.valuation_method
    logger.info(f"🔍 [KARDEX] Valuación consultada: '{article.name}' (SKU: {article.sku}) | Método: {active_method.value}")
    movements = db.query(KardexMovementModel).\
        filter(KardexMovementModel.article_id == article_id).\
        order_by(KardexMovementModel.movement_date.asc(), KardexMovementModel.id.asc()).all()

    # Algoritmo de Valuación Dinámica (PEPS / UEPS / Promedio)
    layers = []  # [(qty, unit_cost)]
    processed_rows = []
    
    tot_entradas_qty = Decimal("0.00")
    tot_entradas_val = Decimal("0.00")
    tot_salidas_qty = Decimal("0.00")
    tot_salidas_val = Decimal("0.00")

    curr_balance_qty = Decimal("0.00")
    curr_balance_val = Decimal("0.00")

    for m in movements:
        qty = Decimal(str(m.quantity))
        u_cost = Decimal(str(m.unit_cost))

        entry_qty = None
        entry_cost = None
        entry_total = None
        exit_qty = None
        exit_cost = None
        exit_total = None

        if m.movement_type in (MovementTypeEnum.ENTRADA, MovementTypeEnum.INVENTARIO_INICIAL):
            entry_qty = qty
            entry_cost = u_cost
            entry_total = qty * u_cost
            
            tot_entradas_qty += qty
            tot_entradas_val += entry_total
            curr_balance_qty += qty
            curr_balance_val += entry_total

            layers.append({"qty": qty, "cost": u_cost})

        elif m.movement_type == MovementTypeEnum.SALIDA:
            exit_qty = qty
            tot_salidas_qty += qty
            calculated_exit_cost = Decimal("0.00")
            remaining_to_dispatch = qty

            if active_method == ValuationMethodEnum.PEPS:
                # FIFO: consume las capas más antiguas primero
                for layer in layers:
                    if remaining_to_dispatch <= Decimal("0.00"):
                        break
                    avail = layer["qty"]
                    if avail > Decimal("0.00"):
                        take = min(avail, remaining_to_dispatch)
                        layer["qty"] -= take
                        calculated_exit_cost += take * layer["cost"]
                        remaining_to_dispatch -= take

            elif active_method == ValuationMethodEnum.UEPS:
                # LIFO: consume las capas más nuevas primero
                for layer in reversed(layers):
                    if remaining_to_dispatch <= Decimal("0.00"):
                        break
                    avail = layer["qty"]
                    if avail > Decimal("0.00"):
                        take = min(avail, remaining_to_dispatch)
                        layer["qty"] -= take
                        calculated_exit_cost += take * layer["cost"]
                        remaining_to_dispatch -= take

            elif active_method == ValuationMethodEnum.PROMEDIO:
                avg_cost = curr_balance_val / curr_balance_qty if curr_balance_qty > 0 else u_cost
                calculated_exit_cost = qty * avg_cost

            exit_total = calculated_exit_cost
            exit_cost = calculated_exit_cost / qty if qty > 0 else Decimal("0.00")
            tot_salidas_val += exit_total
            curr_balance_qty -= qty
            curr_balance_val -= exit_total

        processed_rows.append({
            "id": m.id,
            "date": m.movement_date.strftime("%d %b"),
            "detail": m.detail,
            "reference_type": m.reference_type,
            "reference_doc": m.reference_doc,
            "entry_qty": float(entry_qty) if entry_qty is not None else None,
            "entry_unit_cost": float(entry_cost) if entry_cost is not None else None,
            "entry_total": float(entry_total) if entry_total is not None else None,
            "exit_qty": float(exit_qty) if exit_qty is not None else None,
            "exit_unit_cost": float(exit_cost) if exit_cost is not None else None,
            "exit_total": float(exit_total) if exit_total is not None else None,
            "balance_qty": float(curr_balance_qty),
            "balance_total": float(curr_balance_val)
        })

    return {
        "article": {
            "sku": article.sku,
            "name": article.name,
            "category_code": article.category_code,
            "active_method": active_method
        },
        "kpis": {
            "existencia_fisica": float(curr_balance_qty),
            "costo_unitario_vigente": float(curr_balance_val / curr_balance_qty) if curr_balance_qty > 0 else 0.0,
            "valor_total_valuado": float(curr_balance_val)
        },
        "movements": processed_rows,
        "totales_periodo": {
            "entradas_qty": float(tot_entradas_qty),
            "entradas_val": float(tot_entradas_val),
            "salidas_qty": float(tot_salidas_qty),
            "salidas_val": float(tot_salidas_val),
            "saldo_final_qty": float(curr_balance_qty),
            "saldo_final_val": float(curr_balance_val)
        }
    }

# 12. POST /api/inventario/movimientos
@router.post("/movimientos")
def create_inventory_movement(payload: MovementCreateRequest, db: Session = Depends(get_db)):
    article = db.query(ArticleModel).filter(ArticleModel.id == payload.article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Artículo no encontrado")

    m_date = datetime.strptime(payload.date, "%Y-%m-%d").date() if "-" in payload.date else datetime.now().date()
    qty = Decimal(str(payload.quantity))
    cost = Decimal(str(payload.unit_cost or article.current_unit_cost))
    total_val = qty * cost

    if payload.movement_type == MovementTypeEnum.SALIDA and article.stock < qty:
        raise HTTPException(status_code=400, detail=f"Stock insuficiente ({article.stock} disponibles).")

    # Registrar movimiento
    new_stock = (article.stock + qty) if payload.movement_type == MovementTypeEnum.ENTRADA else (article.stock - qty)
    new_balance_total = (new_stock * cost)

    mov = KardexMovementModel(
        article_id=article.id,
        movement_date=m_date,
        movement_type=payload.movement_type,
        detail=payload.detail,
        reference_type=payload.reference_type,
        reference_doc=payload.reference_doc,
        quantity=qty,
        unit_cost=cost,
        total_cost=total_val,
        balance_quantity=new_stock,
        balance_total=new_balance_total
    )
    db.add(mov)

    # Actualizar stock en artículo
    article.stock = new_stock
    article.current_unit_cost = cost
    db.add(article)

    # Autogenerar Asiento Contable
    cta_inventario = db.query(AccountModel).filter(AccountModel.code == "1.1.05.01").first()
    cta_costo_ventas = db.query(AccountModel).filter(AccountModel.code == "5.1.01.01").first()
    cta_banco = db.query(AccountModel).filter(AccountModel.code == "1.1.01.02").first()

    last_entry = db.query(JournalEntryModel).order_by(JournalEntryModel.entry_number.desc()).first()
    next_num = (last_entry.entry_number + 1) if last_entry else 1

    if payload.movement_type == MovementTypeEnum.ENTRADA:
        # Compra: Debe Inventario, Haber Banco
        asiento = JournalEntryModel(entry_number=next_num, entry_date=m_date, concept=f"Compra de inventario: {payload.detail}")
        db.add(asiento)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=asiento.id, account_id=cta_inventario.id, debit=total_val, credit=0.00, auxiliary=article.name))
        db.add(JournalEntryLineModel(entry_id=asiento.id, account_id=cta_banco.id, debit=0.00, credit=total_val, auxiliary="Pago Mercancía"))
        mov.journal_entry_id = asiento.id

    elif payload.movement_type == MovementTypeEnum.SALIDA:
        # Venta / Costo: Debe Costo de Ventas, Haber Inventario
        asiento = JournalEntryModel(entry_number=next_num, entry_date=m_date, concept=f"Costo de ventas por salida: {payload.detail}")
        db.add(asiento)
        db.flush()
        db.add(JournalEntryLineModel(entry_id=asiento.id, account_id=cta_costo_ventas.id, debit=total_val, credit=0.00, auxiliary=article.name))
        db.add(JournalEntryLineModel(entry_id=asiento.id, account_id=cta_inventario.id, debit=0.00, credit=total_val, auxiliary="Despacho Mercancía"))
        mov.journal_entry_id = asiento.id

    db.commit()
    logger.info(
        f"📦 [KARDEX] Movimiento '{payload.movement_type.value}' registrado: {qty} unids x ${cost} "
        f"| Asiento #{asiento.entry_number} autogenerado en Diario | Nuevo Stock: {new_stock}"
    )
    return {"status": "success", "movement_id": mov.id, "new_stock": float(new_stock)}
