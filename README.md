# 🏛️ Ledger — Sistema de Simulación Contable Integrada

Sistema de simulación contable y financiera para la automatización de procesos operativos y académicos. Garantiza el cumplimiento estricto del **principio de partida doble** ($\sum \text{Debe} = \sum \text{Haber}$) mediante una estructura jerárquica de cuentas (padres e hijas), incorporando módulos integrados de **Inventario Permanente (PEPS / UEPS / Promedio)**, **Activos Fijos y Depreciación**, **Caja Chica y Conciliación Bancaria**, **Soporte Multi-moneda (USD / VES)** y **Exportación de Reportes a Excel y PDF**.

Desarrollado bajo los principios de **Domain-Driven Design (DDD)** y **Arquitectura Limpia Modular**.

---

## 🚀 Stack Tecnológico

* **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons, Axios.
* **Backend**: Python 3.12, FastAPI, SQLAlchemy (ACID Transactions), Pydantic v2.
* **Cálculo Financiero**: Manejo de precisión exacta con `decimal.Decimal` nativo.
* **Exportación & Carga Masiva**: `openpyxl` (Hojas de cálculo Excel `.xlsx`) y `reportlab` (Estados financieros en `.pdf`).
* **Base de Datos**: PostgreSQL / SQLite (soporte relacional con integridad referencial estricta).
* **Pruebas de Invariantes**: `pytest`.

---

## 📐 Arquitectura del Sistema (DDD)

El sistema está organizado en **Bounded Contexts (Módulos de Dominio)** donde la lógica contable está completamente aislada de la base de datos y la interfaz de usuario:

```
contabilidad/
├── backend/
│   ├── app/
│   │   ├── core/                        # Configuración, Base de Datos relacional y Seed
│   │   │   ├── database.py
│   │   │   ├── exceptions.py
│   │   │   └── seed.py                  # Precarga de Plan de Cuentas, Asientos, Kardex y Activos
│   │   ├── modules/
│   │   │   ├── contabilidad/            # Core Domain (Partida Doble, Asientos, Cuentas)
│   │   │   │   ├── domain/              # Modelos puros, Invariantes y Excepciones DDD
│   │   │   │   ├── infrastructure/      # Modelos ORM SQLAlchemy
│   │   │   │   └── presentation/        # Endpoints de Cuentas, Asientos y Balanza
│   │   │   ├── inventario/              # Kardex PEPS / UEPS / Promedio con asientos automáticos
│   │   │   ├── activos_fijos/           # Cédula de activos y depreciación periódica
│   │   │   ├── tesoreria/               # Caja Chica y Conciliación Bancaria
│   │   │   └── reportes/                # Generador de archivos Excel y PDF
│   │   └── main.py                      # Punto de entrada FastAPI con los 18 endpoints
│   ├── tests/                           # Pruebas unitarias de invariantes con pytest
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/                  # Sidebar, Topbar con moneda dual, Caja Didáctica
│   │   ├── views/                       # Dashboard, Libro Diario, Plan de Cuentas, Kardex, Activos, Balanza
│   │   ├── types/                       # Interfaces TypeScript
│   │   ├── data/mockData.ts             # Datos iniciales estandarizados
│   │   └── App.tsx                      # Layout y enrutamiento visual
│   ├── package.json
│   └── tailwind.config.js
│
├── .gitignore
├── .env.example
└── README.md
```

---

## 🛠️ Instalación y Puesta en Marcha

### Prerrequisitos
* Python 3.10+
* Node.js 18+ y npm

### 1. Clonar el Repositorio
```bash
git clone <URL_DE_TU_REPOSITORIO>
cd contabilidad
```

### 2. Configuración del Backend (Python)
```bash
# Crear y activar entorno virtual
python3 -m venv backend/venv
source backend/venv/bin/activate   # En Linux / macOS
# backend\venv\Scripts\activate    # En Windows

# Instalar dependencias
pip install -r backend/requirements.txt

# Iniciar el servidor FastAPI (con recarga automática)
PYTHONPATH=backend uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
> La API estará disponible en `http://localhost:8000`  
> Documentación interactiva Swagger UI: **`http://localhost:8000/docs`**

### 3. Configuración del Frontend (React + Vite)
En otra terminal:
```bash
cd frontend
npm install
npm run dev
```
> La aplicación web estará disponible en **`http://localhost:5173/`**

---

## 🧪 Ejecución de Pruebas Unitarias (DDD)

Para verificar las invariantes matemáticas de la partida doble y las restricciones del árbol de cuentas:

```bash
PYTHONPATH=backend backend/venv/bin/pytest backend/tests/ -v
```

Casos probados:
* ✅ Rechazo de asientos con cuentas de agrupación (padre) no imputables.
* ✅ Rechazo de líneas de asiento con valores negativos o con Debe y Haber simultáneos.
* ✅ Cumplimiento matemático de la partida doble ($\sum \text{Debe} = \sum \text{Haber}$).
* ✅ Bloqueo y emisión de `UnbalancedJournalEntryError` si el asiento está descuadrado por un céntimo.
* ✅ Exigencia de un mínimo de 2 líneas por asiento contable.

---

## 📡 Catálogo de Endpoints API (18 Endpoints)

| Módulo | Método | Endpoint | Descripción |
| :--- | :---: | :--- | :--- |
| **Contabilidad Core** | `GET` | `/api/cuentas` | Listar catálogo de cuentas jerárquico |
| | `POST` | `/api/cuentas` | Crear cuenta con validación de niveles y padre |
| | `POST` | `/api/cuentas/carga-masiva` | Importación masiva desde archivos `.csv` o `.xlsx` |
| | `GET` | `/api/asientos` | Listado histórico de asientos en Libro Diario |
| | `POST` | `/api/asientos` | Registrar asiento validando partida doble estricta |
| | `GET` | `/api/asientos/{id}` | Detalle de asiento con sus líneas y auxiliares |
| **Reportes Contables** | `GET` | `/api/reportes/libro-diario` | Reporte consolidado del Libro Diario |
| | `GET` | `/api/reportes/libro-mayor` | Mayorización de cuentas imputables |
| | `GET` | `/api/reportes/balanza-comprobacion` | Balanza de Comprobación (Sumas y Saldos) |
| **Inventarios & Costos**| `GET` | `/api/inventario/articulos` | Catálogo de artículos con SKU y existencias |
| | `GET` | `/api/inventario/kardex/{id}` | Kardex analítico dinámico (`?metodo=PEPS\|UEPS\|PROMEDIO`) |
| | `POST` | `/api/inventario/movimientos` | Registro de entrada/salida y autogeneración de asiento |
| **Activos Fijos** | `GET` | `/api/activos-fijos` | Cédula de activos, vida útil consumida y VNL |
| | `POST` | `/api/activos-fijos/depreciar`| Depreciación mensual y asiento contra cuenta reguladora |
| **Tesorería** | `GET` | `/api/caja-chica/estado` | Monitor de liquidez del Fondo Fijo y arqueo |
| | `POST` | `/api/bancos/conciliar` | Pareo interactivo de partidas de conciliación |
| | `GET` | `/api/bancos/conciliacion` | Cédula de conciliación con extracto bancario |
| **Exportación** | `GET` | `/api/exportar/excel/{tipo}` | Descargar archivo estructurado en Excel (`.xlsx`) |
| | `GET` | `/api/exportar/pdf/{tipo}` | Descargar estado financiero en PDF (`.pdf`) |

---

## 📄 Licencia

Este proyecto fue desarrollado con fines académicos y de simulación financiera empresarial bajo estándares NIIF / VEN-NIF.
