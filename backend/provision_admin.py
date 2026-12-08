"""Provision the initial administrator account.

Run once against the configured PostgreSQL database:
    python provision_admin.py

The password comes only from backend/.env and is stored as a salted PBKDF2 hash.
"""

from sqlmodel import Session, select

from app.auth import hash_password
from app.config import ADMIN_EMAIL, ADMIN_PASSWORD
from app.db import engine
from app.models import AdminUser, utcnow


def main() -> None:
    with Session(engine) as session:
        admin = session.exec(
            select(AdminUser).where(AdminUser.email == ADMIN_EMAIL)
        ).first()
        if admin:
            admin.password_hash = hash_password(ADMIN_PASSWORD)
            admin.is_active = True
            admin.updated_at = utcnow()
        else:
            admin = AdminUser(
                email=ADMIN_EMAIL,
                password_hash=hash_password(ADMIN_PASSWORD),
                is_active=True,
            )
            session.add(admin)
        session.commit()

    print(f"Provisioned active administrator: {ADMIN_EMAIL}")


if __name__ == "__main__":
    main()
