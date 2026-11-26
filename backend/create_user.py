#!/usr/bin/env python3
"""
Script utilitario para crear usuarios en SUMMA desde la línea de comandos.
Uso:
    python create_user.py "Nombre Completo" "C.I." "correo@usm.edu.ve" "contraseña" "ESTUDIANTE|DOCENTE"

Ejemplo:
    python create_user.py "María Pérez" "V-29.111.222" "maria.perez@usm.edu.ve" "clave123" "ESTUDIANTE"
"""

import sys
import hashlib
from app.core.database import SessionLocal
from app.modules.contabilidad.infrastructure.orm_models import UserModel

def hash_password(password: str) -> str:
    return hashlib.sha256(password.strip().encode("utf-8")).hexdigest()

def create_user(full_name: str, ci: str, email: str, password: str, role: str = "ESTUDIANTE"):
    role = role.strip().upper()
    if role not in ["ESTUDIANTE", "DOCENTE"]:
        print(f"❌ Error: Rol '{role}' no válido. Use 'ESTUDIANTE' o 'DOCENTE'.")
        return

    email = email.strip().lower()
    db = SessionLocal()
    try:
        existing = db.query(UserModel).filter(UserModel.email == email).first()
        if existing:
            print(f"⚠️ El usuario con correo '{email}' ya existe (Rol: {existing.role}, Nombre: {existing.full_name}).")
            return

        user = UserModel(
            email=email,
            password_hash=hash_password(password),
            full_name=full_name.strip(),
            ci=ci.strip().upper(),
            role=role,
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"✅ ¡Usuario creado con éxito!")
        print(f"   ID:       {user.id}")
        print(f"   Nombre:   {user.full_name}")
        print(f"   C.I.:     {user.ci}")
        print(f"   Correo:   {user.email}")
        print(f"   Rol:      {user.role}")
    except Exception as e:
        db.rollback()
        print(f"❌ Error al crear usuario: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) < 5:
        print(__doc__)
        sys.exit(1)

    nombre = sys.argv[1]
    cedula = sys.argv[2]
    correo = sys.argv[3]
    clave = sys.argv[4]
    rol = sys.argv[5] if len(sys.argv) >= 6 else "ESTUDIANTE"

    create_user(nombre, cedula, correo, clave, rol)
