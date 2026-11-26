# ====================================================================
# Etapa 1: Compilar el Frontend React + Vite
# ====================================================================
FROM node:20-slim AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build

# ====================================================================
# Etapa 2: Servidor de Producción FastAPI (Python 3.12)
# ====================================================================
FROM python:3.12-slim
WORKDIR /app

# Instalar dependencias de sistema para compilación y drivers PostgreSQL
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

# Instalar dependencias de Python
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copiar el código fuente del backend
COPY backend/ ./backend/

# Copiar el frontend compilado (dist) generado en la Etapa 1
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Variables de entorno por defecto
ENV PORT=8000
ENV PYTHONUNBUFFERED=1

EXPOSE 8000

# Arrancar Uvicorn sirviendo API + SPA en el mismo puerto
CMD ["sh", "-c", "cd backend && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
