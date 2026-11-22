from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, get_db, Base
from app.core.seed import run_seed

# Importar los 5 Routers Modulares
from app.modules.contabilidad.presentation.router import router as contabilidad_router
from app.modules.inventario.presentation.router import router as inventario_router
from app.modules.activos_fijos.presentation.router import router as activos_fijos_router
from app.modules.tesoreria.presentation.router import router as tesoreria_router
from app.modules.reportes.presentation.router import router as reportes_router

# Crear todas las tablas en la Base de Datos relacional
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Summa - API del Sistema Contable Académico",
    version="1.0.0",
    description="Summa — Simulador Contable y Partida Doble. Motor integral de partida doble, inventarios permanentes (PEPS/UEPS), activos fijos y conciliación bancaria bajo Domain-Driven Design."
)

# Habilitar CORS para comunicación total con el frontend en React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ejecutar el Seed inicial completo al arrancar
@app.on_event("startup")
def startup_seed():
    db = next(get_db())
    try:
        run_seed(db)
    finally:
        db.close()

# Registrar los Routers del Sistema (18 Endpoints en total)
app.include_router(contabilidad_router)
app.include_router(inventario_router)
app.include_router(activos_fijos_router)
app.include_router(tesoreria_router)
app.include_router(reportes_router)

# Health Check
@app.get("/api/health", tags=["Salud del Sistema"])
def health_check():
    return {
        "status": "ok",
        "app": "Summa Contabilidad",
        "version": "1.0.0",
        "endpoints_count": 18,
        "engine": "DDD Clean Architecture"
    }
