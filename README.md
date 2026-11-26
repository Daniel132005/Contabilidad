# 🏛️ Summa — Simulador Contable y Partida Doble

Sistema integral de simulación contable y financiera para la automatización de procesos operativos y académicos. Garantiza el cumplimiento estricto del **principio de partida doble** ($\sum \text{Debe} = \sum \text{Haber}$) mediante una estructura jerárquica de cuentas (padres e hijas), incorporando módulos integrados de **Inventario Permanente (PEPS / UEPS / Promedio)**, **Activos Fijos y Depreciación**, **Caja Chica y Conciliación Bancaria**, **Soporte Multi-moneda (USD / VES)** y **Exportación de Reportes a Excel y PDF**.

Desarrollado bajo los principios de **Domain-Driven Design (DDD)**, **Arquitectura Limpia Modular** y respaldado en la nube con **Neon Serverless PostgreSQL**.

> 📋 **Guía de Pruebas y Casos de Uso:** Consulta el documento completo con el protocolo paso a paso para pruebas multi-usuario y demostración en [GUIA_DE_PRUEBAS_Y_CASOS_DE_USO.md](file:///home/danielcastellano/Desktop/contabilidad/GUIA_DE_PRUEBAS_Y_CASOS_DE_USO.md).

---

## 🚀 Stack Tecnológico

* **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons, Axios.
* **Backend**: Python 3.12, FastAPI, SQLAlchemy (ACID Transactions), Pydantic v2.
* **Base de Datos**: Neon PostgreSQL Serverless (Pooler / PgBouncer con soporte cloud y alta concurrencia) / SQLite local fallback.
* **Cálculo Financiero**: Manejo de precisión exacta con `decimal.Decimal` nativo.
* **Exportación & Carga Masiva**: `openpyxl` (Hojas de cálculo Excel `.xlsx`) y `reportlab` (Estados financieros en `.pdf`).
* **Pruebas de Invariantes**: `pytest`.

---

## ⚡ Comandos Rápidos para Iniciar el Proyecto

Abre dos terminales en la raíz del proyecto (`contabilidad/`):

### Terminal 1 — Backend (FastAPI + Neon PostgreSQL)
```bash
# 1. Activar entorno virtual
source backend/venv/bin/activate

# 2. Iniciar servidor FastAPI (puerto 8000 con recarga automática)
PYTHONPATH=backend uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
* 🌐 **API Base:** `http://localhost:8000`
* 📖 **Swagger UI (Documentación interactiva de 18 endpoints):** `http://localhost:8000/docs`

---

### Terminal 2 — Frontend (React + Vite + Tailwind)
```bash
# 1. Entrar al directorio frontend
cd frontend

# 2. Iniciar servidor de desarrollo Vite (puerto 5173)
npm run dev
```
* 💻 **Aplicación Web:** `http://localhost:5173`

---

## ⚙️ Configuración de Variables de Entorno (`.env`)

El sistema detecta automáticamente la presencia de un archivo `.env` en la raíz del proyecto.

### Ejemplo de archivo `.env`:
```env
# --- Configuración Backend (FastAPI) ---
HOST=0.0.0.0
PORT=8000
ENVIRONMENT=development

# --- Base de Datos (Neon PostgreSQL Serverless) ---
DATABASE_URL=postgresql://neondb_owner:<TU_PASSWORD>@<TU_ENDPOINT_ID>-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

# --- Configuración Frontend (Vite) ---
VITE_API_URL=http://localhost:8000
```

> [!TIP]
> Si deseas trabajar offline sin conexión a internet, basta con comentar la URL de Neon y descomentar SQLite en `.env`:
> `DATABASE_URL=sqlite:///./backend/contabilidad.db`

---

## 📐 Arquitectura del Sistema (DDD)

El sistema está organizado en **Bounded Contexts (Módulos de Dominio)** donde la lógica contable está completamente desacoplada de la base de datos y la interfaz de usuario:

```
contabilidad/
├── backend/
│   ├── app/
│   │   ├── core/                        # Conexión Neon/SQLite, pooling y Seed inicial
│   │   │   ├── database.py              # Engine con pool_pre_ping y soporte psycopg
│   │   │   ├── exceptions.py
│   │   │   └── seed.py                  # Precarga de 27 cuentas, asientos, Kardex y activos
│   │   ├── modules/
│   │   │   ├── contabilidad/            # Core Domain (Partida Doble, Asientos, Plan de Cuentas)
│   │   │   │   ├── domain/              # Modelos puros, Invariantes y Excepciones DDD
│   │   │   │   ├── infrastructure/      # Modelos ORM SQLAlchemy relacionales
│   │   │   │   └── presentation/        # Endpoints de Cuentas, Asientos y Balanza
│   │   │   ├── inventario/              # Kardex PEPS / UEPS / Promedio con asientos automáticos
│   │   │   ├── activos_fijos/           # Cédula de activos y depreciación periódica
│   │   │   ├── tesoreria/               # Caja Chica y Conciliación Bancaria con extracto
│   │   │   └── reportes/                # Generador de archivos Excel y PDF
│   │   └── main.py                      # Punto de entrada FastAPI con los 18 endpoints
│   ├── tests/                           # Pruebas unitarias de invariantes con pytest
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/                  # Sidebar (Responsive Drawer), Topbar (USD/VES), DidacticBox
│   │   ├── views/                       # Dashboard, Libro Diario, Plan de Cuentas, Kardex, Activos, Balanza
│   │   ├── types/                       # Interfaces TypeScript de modelos contables
│   │   ├── data/mockData.ts             # Datos iniciales estandarizados
│   │   └── App.tsx                      # Layout y enrutamiento visual
│   ├── package.json
│   └── tailwind.config.js
│
├── .gitignore                           # Excluye .env, venvs, bases locales y node_modules
├── .env.example                         # Plantilla documentada de variables de entorno
└── README.md
```

---

## 🧪 Pruebas Unitarias de Invariantes (Domain Testing)

Para ejecutar la suite de pruebas unitarias que validan la lógica contable pura:

```bash
PYTHONPATH=backend backend/venv/bin/pytest backend/tests/ -v
```

Casos probados:
* ✅ Rechazo de asientos con cuentas de agrupación (padre) no imputables.
* ✅ Rechazo de líneas de asiento con valores negativos o con Debe y Haber simultáneos.
* ✅ Cumplimiento matemático de la partida doble ($\sum \text{Debe} = \sum \text{Haber}$).
* ✅ Bloqueo y emisión de `UnbalancedJournalEntryError` si el asiento está descuadrado por un solo céntimo.
* ✅ Exigencia de un mínimo de 2 líneas por asiento contable.

---

## 📡 Catálogo de Endpoints API (23 Endpoints)

| Módulo | Método | Endpoint | Descripción |
| :--- | :---: | :--- | :--- |
| **Autenticación & RBAC** | `POST` | `/api/auth/login` | Inicio de sesión con validación de hash SHA-256 |
| | `POST` | `/api/auth/quick-login` | Acceso rápido en 1-Clic para defensas académicas |
| | `POST` | `/api/auth/register` | Registro de usuarios (Docente protegido por clave de cátedra) |
| | `GET` | `/api/auth/demo-users` | Listado de usuarios activos para verificación |
| **Evaluación Pedagógica** | `GET` | `/api/evaluacion/auditoria` | Cruce con Solución Maestra ($\Delta$) y Rúbrica sobre 20 pts |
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

## 📊 Diagramas de Flujo y Procesos

La documentación gráfica y formal de los procesos del sistema se encuentra disponible en:
* 📄 **[Diagramas de Proceso SUMMA (`docs/diagramas_proceso_summa.md`)](file:///home/danielcastellano/Desktop/contabilidad/docs/diagramas_proceso_summa.md)**: Incluye diagramas Mermaid del Macroproceso General en 3 fases, Autenticación y RBAC con Clave de Cátedra, Auditoría Pedagógica y Rúbricas sobre 20 pts, Asientos de Partida Doble, Kardex Multicapa (NIC 2), Depreciación Lineal (NIC 16) y Conciliación Bancaria (NIC 7).

---

## 📄 Licencia

Este proyecto fue desarrollado con fines académicos y de simulación financiera empresarial bajo estándares NIIF / VEN-NIF.

---

## 💻 Comandos para Iniciar los Servidores

### Backend
```bash
# 1. Activar el entorno virtual de Python
source backend/venv/bin/activate

# 2. Levantar el servidor Uvicorn en el puerto 8000 con recarga en vivo
PYTHONPATH=backend uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend
```bash
# 1. Ingresar a la carpeta frontend
cd frontend

# 2. Iniciar el servidor de desarrollo Vite
npm run dev
```

