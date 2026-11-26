from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel
import io
import csv

from app.core.database import get_db
from app.core.exceptions import DomainException
from app.core.logger import logger
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
from app.modules.contabilidad.domain.models import Account, JournalEntry, JournalEntryLine
from app.modules.contabilidad.infrastructure.orm_models import (
    AccountModel,
    JournalEntryModel,
    JournalEntryLineModel
)

router = APIRouter(prefix="/api", tags=["Contabilidad Core"])

# --- Schemas ---
class AccountCreateRequest(BaseModel):
    code: str
    name: str
    account_type: AccountType
    nature: AccountNature
    level: int
    parent_id: Optional[int] = None
    is_postable: bool = True
    is_reguladora: bool = False

class AccountResponse(BaseModel):
    id: int
    code: str
    name: str
    account_type: str
    nature: str
    level: int
    parent_id: Optional[int] = None
    is_postable: bool
    is_reguladora: bool

    class Config:
        from_attributes = True

class EntryLineRequest(BaseModel):
    account_code: str
    auxiliary: Optional[str] = None
    debit: float = 0.0
    credit: float = 0.0

class CreateEntryRequest(BaseModel):
    date: str
    concept: str
    currency_code: str = "USD"
    user_id: Optional[int] = None
    lines: List[EntryLineRequest]

# 1. GET /api/cuentas
@router.get("/cuentas", response_model=List[AccountResponse])
def get_accounts(db: Session = Depends(get_db)):
    return db.query(AccountModel).order_by(AccountModel.code).all()

# 2. POST /api/cuentas
@router.post("/cuentas", response_model=AccountResponse)
def create_account(payload: AccountCreateRequest, db: Session = Depends(get_db)):
    existing = db.query(AccountModel).filter(AccountModel.code == payload.code).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Ya existe una cuenta con el código {payload.code}")

    if payload.parent_id:
        parent = db.query(AccountModel).filter(AccountModel.id == payload.parent_id).first()
        if not parent:
            raise HTTPException(status_code=400, detail="La cuenta padre especificada no existe.")
        if parent.is_postable:
            # Una cuenta padre no debe ser imputable directamente
            parent.is_postable = False
            db.add(parent)

    account = AccountModel(
        code=payload.code,
        name=payload.name,
        account_type=payload.account_type,
        nature=payload.nature,
        level=payload.level,
        parent_id=payload.parent_id,
        is_postable=payload.is_postable,
        is_reguladora=payload.is_reguladora
    )
    db.add(account)
    db.commit()
    db.refresh(account)
    return account

# 3. POST /api/cuentas/carga-masiva
@router.post("/cuentas/carga-masiva")
async def bulk_upload_accounts(file: UploadFile = File(...), db: Session = Depends(get_db)):
    contents = await file.read()
    created_count = 0
    filename = file.filename.lower()

    if filename.endswith(".csv"):
        text_data = contents.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text_data))
        for row in reader:
            code = row.get("codigo", "").strip()
            name = row.get("nombre", "").strip()
            tipo = row.get("tipo", "ACTIVO").strip()
            nat = row.get("naturaleza", "DEUDORA").strip()
            nivel = int(row.get("nivel", 4))
            imp = row.get("imputable", "true").lower() in ("true", "1", "si")
            reg = row.get("reguladora", "false").lower() in ("true", "1", "si")

            if code and not db.query(AccountModel).filter(AccountModel.code == code).first():
                db.add(AccountModel(
                    code=code,
                    name=name,
                    account_type=AccountType(tipo) if tipo in AccountType._value2member_map_ else AccountType.ACTIVO,
                    nature=AccountNature(nat) if nat in AccountNature._value2member_map_ else AccountNature.DEUDORA,
                    level=nivel,
                    is_postable=imp,
                    is_reguladora=reg
                ))
                created_count += 1
        db.commit()

    elif filename.endswith((".xlsx", ".xls")):
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(contents))
        sheet = wb.active
        # Salta encabezados en fila 1
        for row in sheet.iter_rows(min_row=2, values_only=True):
            if not row or not row[0]:
                continue
            code = str(row[0]).strip()
            name = str(row[1]).strip() if len(row) > 1 and row[1] else "Cuenta"
            tipo = str(row[2]).strip().upper() if len(row) > 2 and row[2] else "ACTIVO"
            nat = str(row[3]).strip().capitalize() if len(row) > 3 and row[3] else "Deudora"
            nivel = int(row[4]) if len(row) > 4 and row[4] else 4
            imp = bool(row[5]) if len(row) > 5 else True
            reg = bool(row[6]) if len(row) > 6 else False

            if not db.query(AccountModel).filter(AccountModel.code == code).first():
                db.add(AccountModel(
                    code=code,
                    name=name,
                    account_type=AccountType(tipo) if tipo in AccountType._value2member_map_ else AccountType.ACTIVO,
                    nature=AccountNature.DEUDORA if "deud" in nat.lower() else AccountNature.ACREEDORA,
                    level=nivel,
                    is_postable=imp,
                    is_reguladora=reg
                ))
                created_count += 1
        db.commit()
    else:
        raise HTTPException(status_code=400, detail="Formato de archivo no compatible. Use .csv o .xlsx")

    logger.info(f"📂 [CARGA MASIVA] Archivo '{filename}' procesado: {created_count} cuentas agregadas.")
    return {"status": "success", "imported_accounts": created_count}

# 4. GET /api/asientos
@router.get("/asientos")
def get_journal_entries(user_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(JournalEntryModel)
    if user_id is not None:
        query = query.filter((JournalEntryModel.user_id == None) | (JournalEntryModel.user_id == user_id))
    entries = query.order_by(JournalEntryModel.entry_number.desc()).all()
    result = []
    for e in entries:
        total_debe = sum((float(l.debit) for l in e.lines), 0.0)
        total_haber = sum((float(l.credit) for l in e.lines), 0.0)
        result.append({
            "id": e.id,
            "entry_number": e.entry_number,
            "entry_date": e.entry_date.strftime("%Y-%m-%d"),
            "concept": e.concept,
            "status": e.status,
            "total_amount": total_debe,
            "is_balanced": abs(total_debe - total_haber) < 0.01,
            "lines_count": len(e.lines),
            "user_id": e.user_id,
            "student_name": e.user.full_name if e.user else "Apertura General"
        })
    return result

# 5. POST /api/asientos
@router.post("/asientos")
def create_journal_entry(payload: CreateEntryRequest, db: Session = Depends(get_db)):
    if payload.currency_code not in ["USD", "VES", "Bs."]:
        raise HTTPException(status_code=400, detail="Moneda no soportada. Solo se admite USD o VES.")

    entry_date = datetime.strptime(payload.date, "%Y-%m-%d").date() if "-" in payload.date else datetime.now().date()
    
    last_entry = db.query(JournalEntryModel).order_by(JournalEntryModel.entry_number.desc()).first()
    next_num = (last_entry.entry_number + 1) if last_entry else 1

    domain_entry = JournalEntry(
        id=None,
        entry_number=next_num,
        entry_date=entry_date,
        concept=payload.concept,
        currency_code=payload.currency_code
    )

    for line in payload.lines:
        account = db.query(AccountModel).filter(AccountModel.code == line.account_code).first()
        if not account:
            raise HTTPException(status_code=400, detail=f"La cuenta {line.account_code} no existe.")
        
        if not account.is_postable:
            raise HTTPException(
                status_code=400,
                detail=f"La cuenta '{account.code} - {account.name}' es de agrupación y no admite asientos directos."
            )

        domain_line = JournalEntryLine(
            id=None,
            account_id=account.id,
            account_code=account.code,
            account_name=account.name,
            debit=Decimal(str(line.debit)),
            credit=Decimal(str(line.credit))
        )
        domain_entry.add_line(domain_line)

    try:
        domain_entry.validate_invariants()
    except DomainException as e:
        logger.warning(f"⚠️ [ASIENTO RECHAZADO] Falla en partida doble o invariante: {e}")
        raise HTTPException(status_code=400, detail=str(e))

    db_entry = JournalEntryModel(
        entry_number=domain_entry.entry_number,
        entry_date=domain_entry.entry_date,
        concept=domain_entry.concept,
        status=EntryStatus.APROBADO,
        currency_code=domain_entry.currency_code,
        user_id=payload.user_id
    )
    db.add(db_entry)
    db.flush()

    for d_line in domain_entry.lines:
        db_line = JournalEntryLineModel(
            entry_id=db_entry.id,
            account_id=d_line.account_id,
            auxiliary=next((l.auxiliary for l in payload.lines if l.account_code == d_line.account_code), None),
            debit=d_line.debit,
            credit=d_line.credit
        )
        db.add(db_line)

    db.commit()
    logger.info(
        f"📗 [ASIENTO #{db_entry.entry_number}] Registrado exitosamente | Fecha: {db_entry.entry_date} "
        f"| Monto: ${domain_entry.total_debit} | {len(domain_entry.lines)} partidas | ✅ Partida Doble OK"
    )
    return {"status": "success", "entry_number": db_entry.entry_number, "id": db_entry.id}

# 6. GET /api/asientos/{id}
@router.get("/asientos/{id}")
def get_journal_entry_detail(id: int, db: Session = Depends(get_db)):
    entry = db.query(JournalEntryModel).filter(JournalEntryModel.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Asiento no encontrado.")

    lines_data = []
    for l in entry.lines:
        lines_data.append({
            "id": l.id,
            "account_code": l.account.code,
            "account_name": l.account.name,
            "auxiliary": l.auxiliary,
            "debit": float(l.debit),
            "credit": float(l.credit)
        })

    return {
        "id": entry.id,
        "entry_number": entry.entry_number,
        "entry_date": entry.entry_date.strftime("%Y-%m-%d"),
        "concept": entry.concept,
        "status": entry.status,
        "currency_code": entry.currency_code,
        "lines": lines_data
    }

# 7. GET /api/reportes/libro-diario
@router.get("/reportes/libro-diario")
def get_libro_diario(db: Session = Depends(get_db)):
    entries = db.query(JournalEntryModel).order_by(JournalEntryModel.entry_number.asc()).all()
    result = []
    total_general_debe = Decimal("0.00")
    total_general_haber = Decimal("0.00")

    for e in entries:
        lines = []
        for l in e.lines:
            lines.append({
                "account_code": l.account.code,
                "account_name": l.account.name,
                "auxiliary": l.auxiliary,
                "debit": float(l.debit),
                "credit": float(l.credit)
            })
            total_general_debe += l.debit
            total_general_haber += l.credit

        result.append({
            "entry_number": e.entry_number,
            "date": e.entry_date.strftime("%Y-%m-%d"),
            "concept": e.concept,
            "lines": lines
        })

    return {
        "entries": result,
        "total_debe": float(total_general_debe),
        "total_haber": float(total_general_haber),
        "is_balanced": total_general_debe == total_general_haber
    }

# 8. GET /api/reportes/libro-mayor
@router.get("/reportes/libro-mayor")
def get_libro_mayor(db: Session = Depends(get_db)):
    # Mayoriza todas las cuentas imputables que tienen movimientos
    accounts = db.query(AccountModel).filter(AccountModel.is_postable == True).order_by(AccountModel.code).all()
    mayor = []

    for acc in accounts:
        movs = db.query(JournalEntryLineModel).filter(JournalEntryLineModel.account_id == acc.id).all()
        if not movs:
            continue
        tot_debe = sum((m.debit for m in movs), Decimal("0.00"))
        tot_haber = sum((m.credit for m in movs), Decimal("0.00"))
        
        # Saldo según naturaleza
        if acc.nature == AccountNature.DEUDORA:
            saldo = tot_debe - tot_haber
        else:
            saldo = tot_haber - tot_debe

        mayor.append({
            "account_code": acc.code,
            "account_name": acc.name,
            "nature": acc.nature,
            "total_debe": float(tot_debe),
            "total_haber": float(tot_haber),
            "saldo": float(saldo),
            "movimientos_count": len(movs)
        })

    return mayor

# 9. GET /api/reportes/balanza-comprobacion
@router.get("/reportes/balanza-comprobacion")
def get_balanza_comprobacion(db: Session = Depends(get_db)):
    accounts = db.query(AccountModel).filter(AccountModel.is_postable == True).order_by(AccountModel.code).all()
    items = []
    tot_debe_acum = Decimal("0.00")
    tot_haber_acum = Decimal("0.00")
    tot_saldo_deudor = Decimal("0.00")
    tot_saldo_acreedor = Decimal("0.00")

    for acc in accounts:
        debe = db.query(func.coalesce(func.sum(JournalEntryLineModel.debit), Decimal("0.00"))).\
            filter(JournalEntryLineModel.account_id == acc.id).scalar()
        haber = db.query(func.coalesce(func.sum(JournalEntryLineModel.credit), Decimal("0.00"))).\
            filter(JournalEntryLineModel.account_id == acc.id).scalar()

        if debe == Decimal("0.00") and haber == Decimal("0.00"):
            continue

        saldo_deudor = Decimal("0.00")
        saldo_acreedor = Decimal("0.00")

        if debe > haber:
            saldo_deudor = debe - haber
        elif haber > debe:
            saldo_acreedor = haber - debe

        tot_debe_acum += debe
        tot_haber_acum += haber
        tot_saldo_deudor += saldo_deudor
        tot_saldo_acreedor += saldo_acreedor

        items.append({
            "code": acc.code,
            "description": acc.name,
            "category_badge": acc.account_type,
            "is_reguladora": acc.is_reguladora,
            "debe": float(debe),
            "haber": float(haber),
            "saldo_deudor": float(saldo_deudor),
            "saldo_acreedor": float(saldo_acreedor)
        })

    return {
        "items": items,
        "totales": {
            "total_movimientos_debe": float(tot_debe_acum),
            "total_movimientos_haber": float(tot_haber_acum),
            "total_saldo_deudor": float(tot_saldo_deudor),
            "total_saldo_acreedor": float(tot_saldo_acreedor),
            "sumas_iguales_verificadas": tot_debe_acum == tot_haber_acum and tot_saldo_deudor == tot_saldo_acreedor
        }
    }
