from sqlalchemy import Column, Integer, String, Boolean, Numeric, Date, ForeignKey, Enum as SQLEnum, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.modules.contabilidad.domain.enums import AccountType, AccountNature, EntryStatus
import enum

# --- Módulo Contabilidad Core ---

class AccountModel(Base):
    __tablename__ = "cuentas"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    account_type = Column(SQLEnum(AccountType), nullable=False)
    nature = Column(SQLEnum(AccountNature), nullable=False)
    level = Column(Integer, nullable=False)
    parent_id = Column(Integer, ForeignKey("cuentas.id"), nullable=True)
    is_postable = Column(Boolean, default=True, nullable=False)
    is_reguladora = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    children = relationship("AccountModel", backref="parent", remote_side=[id])
    lines = relationship("JournalEntryLineModel", back_populates="account")

class JournalEntryModel(Base):
    __tablename__ = "asientos"

    id = Column(Integer, primary_key=True, index=True)
    entry_number = Column(Integer, unique=True, index=True, nullable=False)
    entry_date = Column(Date, nullable=False)
    concept = Column(String(500), nullable=False)
    status = Column(SQLEnum(EntryStatus), default=EntryStatus.APROBADO, nullable=False)
    currency_code = Column(String(10), default="USD", nullable=False)
    exchange_rate = Column(Numeric(14, 4), default=1.0000, nullable=False)
    user_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)

    lines = relationship("JournalEntryLineModel", back_populates="entry", cascade="all, delete-orphan")
    user = relationship("UserModel", foreign_keys=[user_id])

class JournalEntryLineModel(Base):
    __tablename__ = "asiento_lineas"

    id = Column(Integer, primary_key=True, index=True)
    entry_id = Column(Integer, ForeignKey("asientos.id"), nullable=False)
    account_id = Column(Integer, ForeignKey("cuentas.id"), nullable=False)
    auxiliary = Column(String(200), nullable=True)
    debit = Column(Numeric(18, 2), default=0.00, nullable=False)
    credit = Column(Numeric(18, 2), default=0.00, nullable=False)

    entry = relationship("JournalEntryModel", back_populates="lines")
    account = relationship("AccountModel", back_populates="lines")

# --- Módulo Inventarios & Costos ---

class ValuationMethodEnum(str, enum.Enum):
    PEPS = "PEPS"
    UEPS = "UEPS"
    PROMEDIO = "PROMEDIO"

class MovementTypeEnum(str, enum.Enum):
    ENTRADA = "ENTRADA"
    SALIDA = "SALIDA"
    INVENTARIO_INICIAL = "INVENTARIO_INICIAL"

class ArticleModel(Base):
    __tablename__ = "articulos"

    id = Column(Integer, primary_key=True, index=True)
    sku = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    category_code = Column(String(50), default="1.1.05.02")
    valuation_method = Column(SQLEnum(ValuationMethodEnum), default=ValuationMethodEnum.PEPS, nullable=False)
    stock = Column(Numeric(14, 2), default=0.00, nullable=False)
    current_unit_cost = Column(Numeric(18, 2), default=0.00, nullable=False)

    movements = relationship("KardexMovementModel", back_populates="article", cascade="all, delete-orphan")

class KardexMovementModel(Base):
    __tablename__ = "kardex_movimientos"

    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articulos.id"), nullable=False)
    movement_date = Column(Date, nullable=False)
    movement_type = Column(SQLEnum(MovementTypeEnum), nullable=False)
    detail = Column(String(200), nullable=False)
    reference_type = Column(String(50), nullable=True)
    reference_doc = Column(String(50), nullable=True)
    
    quantity = Column(Numeric(14, 2), nullable=False)
    unit_cost = Column(Numeric(18, 2), nullable=False)
    total_cost = Column(Numeric(18, 2), nullable=False)
    
    balance_quantity = Column(Numeric(14, 2), nullable=False)
    balance_total = Column(Numeric(18, 2), nullable=False)
    
    journal_entry_id = Column(Integer, ForeignKey("asientos.id"), nullable=True)

    article = relationship("ArticleModel", back_populates="movements")

# --- Módulo Activos Fijos ---

class FixedAssetModel(Base):
    __tablename__ = "activos_fijos"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    account_code = Column(String(50), nullable=False)
    specification = Column(String(255), nullable=True)
    acquisition_date = Column(Date, nullable=False)
    acquisition_cost = Column(Numeric(18, 2), nullable=False)
    salvage_value = Column(Numeric(18, 2), default=0.00, nullable=False)
    useful_life_months = Column(Integer, nullable=False)
    consumed_months = Column(Integer, default=0, nullable=False)
    monthly_depreciation = Column(Numeric(18, 2), nullable=False)
    accrued_depreciation = Column(Numeric(18, 2), default=0.00, nullable=False)

# --- Módulo Tesorería (Caja Chica y Conciliación Bancaria) ---

class PettyCashModel(Base):
    __tablename__ = "caja_chica"

    id = Column(Integer, primary_key=True, index=True)
    account_code = Column(String(50), default="1.1.01.01", nullable=False)
    assigned_fund = Column(Numeric(18, 2), default=500.00, nullable=False)
    available_cash = Column(Numeric(18, 2), default=380.00, nullable=False)
    custody_vouchers = Column(Numeric(18, 2), default=120.00, nullable=False)
    pending_vouchers_count = Column(Integer, default=3, nullable=False)

class BankReconciliationItemModel(Base):
    __tablename__ = "banco_conciliacion"

    id = Column(Integer, primary_key=True, index=True)
    item_date = Column(Date, nullable=False)
    bank_concept = Column(String(200), nullable=False)
    bank_amount = Column(Numeric(18, 2), nullable=False)
    ledger_concept = Column(String(200), nullable=True)
    ledger_amount = Column(Numeric(18, 2), nullable=True)
    status = Column(String(50), default="Pareado", nullable=False)
    is_matched = Column(Boolean, default=True, nullable=False)

# --- Módulo Autenticación y Control de Acceso (Usuarios y Roles) ---

class UserModel(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_hash = Column(String(128), nullable=False)
    full_name = Column(String(150), nullable=False)
    ci = Column(String(30), nullable=False)
    role = Column(String(30), nullable=False)  # "DOCENTE" o "ESTUDIANTE"
    is_active = Column(Boolean, default=True, nullable=False)
