import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Localizar y cargar archivo .env desde la raíz del proyecto o backend
root_env = Path(__file__).resolve().parent.parent.parent.parent / ".env"
backend_env = Path(__file__).resolve().parent.parent.parent / ".env"

if root_env.exists():
    load_dotenv(dotenv_path=root_env)
elif backend_env.exists():
    load_dotenv(dotenv_path=backend_env)
else:
    load_dotenv()

# Obtener URL de Base de Datos
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./backend/contabilidad.db")

# Compatibilidad con SQLAlchemy 2.0 si el prefijo es postgres://
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Configuración de Engine según motor (SQLite vs PostgreSQL/Neon con fallback)
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False}
    )
else:
    # Intento de conexión a PostgreSQL con fallback a SQLite local si no hay red
    try:
        temp_engine = create_engine(
            DATABASE_URL,
            pool_pre_ping=True,
            pool_recycle=300,
            pool_size=10,
            max_overflow=20
        )
        with temp_engine.connect() as conn:
            pass
        engine = temp_engine
    except Exception as e:
        sqlite_path = Path(__file__).resolve().parent.parent.parent / "contabilidad.db"
        DATABASE_URL = f"sqlite:///{sqlite_path}"
        engine = create_engine(
            DATABASE_URL,
            connect_args={"check_same_thread": False}
        )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def ensure_schema_migrations(engine_instance):
    from sqlalchemy import text, inspect
    try:
        insp = inspect(engine_instance)
        if "asientos" in insp.get_table_names():
            cols = [c["name"] for c in insp.get_columns("asientos")]
            if "user_id" not in cols:
                with engine_instance.connect() as conn:
                    if "sqlite" in str(engine_instance.url):
                        conn.execute(text("ALTER TABLE asientos ADD COLUMN user_id INTEGER;"))
                    else:
                        conn.execute(text("ALTER TABLE asientos ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES usuarios(id);"))
                    conn.commit()
    except Exception:
        pass

# Ejecutar migración suave de columnas
ensure_schema_migrations(engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
