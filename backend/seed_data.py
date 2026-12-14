import os
import sys

# Add backend directory to sys.path so we can import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.services.demo_seed_service import seed_demo_for_user


def seed():
    db = SessionLocal()
    try:
        email = "portfolio@teste.com"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                name="Conta de Portfólio",
                email=email,
                password_hash=get_password_hash("portfolio123"),
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"User created: {user.email}")
        else:
            print(f"User already exists: {user.email}")

        result = seed_demo_for_user(db, user)
        print(result["message"])
        print("Email: portfolio@teste.com")
        print("Password: portfolio123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
