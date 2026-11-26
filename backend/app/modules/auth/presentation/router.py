from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import hashlib
import time
import os

from app.core.database import get_db
from app.core.logger import logger
from app.modules.contabilidad.infrastructure.orm_models import UserModel

router = APIRouter(prefix="/api/auth", tags=["Autenticación y Control de Acceso"])

# Clave de Autorización Institucional para Registro de Personal Docente (Rol Máximo)
TEACHER_SECRET_CODE = os.getenv("TEACHER_SECRET_CODE", "USM-DOCENTE-2026")

class LoginRequest(BaseModel):
    email: str
    password: str

class QuickLoginRequest(BaseModel):
    role: str  # "DOCENTE" o "ESTUDIANTE"

class RegisterRequest(BaseModel):
    full_name: str
    ci: str
    email: str
    password: str
    role: str = "ESTUDIANTE"
    teacher_code: Optional[str] = None

def hash_password(password: str) -> str:
    return hashlib.sha256(password.strip().encode("utf-8")).hexdigest()

@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    user = db.query(UserModel).filter(UserModel.email == email_clean).first()
    
    if not user:
        logger.warning(f"⚠️ [AUTH] Intento de acceso fallido: usuario '{email_clean}' no encontrado.")
        raise HTTPException(status_code=401, detail="Correo institucional o contraseña incorrecta.")

    if user.password_hash != hash_password(payload.password):
        logger.warning(f"⚠️ [AUTH] Contraseña incorrecta para '{email_clean}'.")
        raise HTTPException(status_code=401, detail="Correo institucional o contraseña incorrecta.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Este usuario se encuentra inactivo en el sistema.")

    token = f"usm-auth-{user.id}-{int(time.time())}"
    logger.info(f"🔑 [AUTH] Inicio de sesión: {user.full_name} | Rol: {user.role} | C.I.: {user.ci}")

    return {
        "status": "success",
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "ci": user.ci,
            "role": user.role
        }
    }

@router.post("/quick-login")
def quick_login(payload: QuickLoginRequest, db: Session = Depends(get_db)):
    target_role = payload.role.strip().upper()
    user = db.query(UserModel).filter(UserModel.role == target_role, UserModel.is_active == True).first()

    if not user:
        raise HTTPException(status_code=404, detail=f"No se encontró un usuario demo para el rol {target_role}.")

    token = f"usm-quick-{user.id}-{int(time.time())}"
    logger.info(f"⚡ [AUTH] Acceso rápido (1-Clic): {user.full_name} ({user.role})")

    return {
        "status": "success",
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "ci": user.ci,
            "role": user.role
        }
    }

@router.post("/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    full_name_clean = payload.full_name.strip()
    ci_clean = payload.ci.strip().upper()
    role_clean = payload.role.strip().upper()

    if role_clean not in ["ESTUDIANTE", "DOCENTE"]:
        role_clean = "ESTUDIANTE"

    # Control de Acceso Estricto: Solo con Código de Autorización Institucional se crea un DOCENTE
    if role_clean == "DOCENTE":
        expected_code = os.getenv("TEACHER_SECRET_CODE", "USM-DOCENTE-2026").strip()
        provided_code = (payload.teacher_code or "").strip()
        if provided_code != expected_code:
            logger.warning(f"🚫 [AUTH] Intento no autorizado de registrar DOCENTE para '{email_clean}'. Código de cátedra inválido o ausente.")
            raise HTTPException(
                status_code=403,
                detail="Acceso restringido: El rol DOCENTE posee privilegios de auditoría y evaluación máxima. Requiere el Código de Autorización de Cátedra emitido por la coordinación."
            )

    if len(payload.password.strip()) < 4:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 4 caracteres.")

    if not full_name_clean:
        raise HTTPException(status_code=400, detail="El nombre completo es obligatorio.")

    existing_user = db.query(UserModel).filter(UserModel.email == email_clean).first()
    if existing_user:
        raise HTTPException(status_code=400, detail=f"El correo '{email_clean}' ya se encuentra registrado.")

    new_user = UserModel(
        email=email_clean,
        password_hash=hash_password(payload.password),
        full_name=full_name_clean,
        ci=ci_clean if ci_clean else "V-00.000.000",
        role=role_clean,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = f"usm-auth-{new_user.id}-{int(time.time())}"
    logger.info(f"✨ [AUTH] Nuevo usuario registrado: {new_user.full_name} | Rol: {new_user.role} | C.I.: {new_user.ci}")

    return {
        "status": "success",
        "message": "Usuario registrado exitosamente.",
        "token": token,
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "ci": new_user.ci,
            "role": new_user.role
        }
    }

@router.get("/demo-users")
def get_demo_users(db: Session = Depends(get_db)):
    users = db.query(UserModel).filter(UserModel.is_active == True).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "ci": u.ci,
            "role": u.role
        }
        for u in users
    ]
