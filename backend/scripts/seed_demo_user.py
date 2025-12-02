"""
Seed script to create demo user for testing.

Demo Credentials:
    Email: demo@zephyr.app
    Password: DemoPass123

Run from backend directory:
    python -m scripts.seed_demo_user

Or via docker:
    docker exec -it ai-task-manager-backend python -m scripts.seed_demo_user
"""

import sys
from pathlib import Path

# Add the backend app to the path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.user import User
from app.auth.password import hash_password


# Demo user credentials
DEMO_EMAIL = "demo@zephyr.app"
DEMO_PASSWORD = "DemoPass123"
DEMO_FULL_NAME = "Demo User"


def create_demo_user(db: Session) -> User | None:
    """Create demo user if it doesn't exist."""

    # Check if demo user already exists
    existing_user = db.query(User).filter(User.email == DEMO_EMAIL).first()

    if existing_user:
        print(f"Demo user already exists: {DEMO_EMAIL}")
        return existing_user

    # Create new demo user
    demo_user = User(
        email=DEMO_EMAIL,
        hashed_password=hash_password(DEMO_PASSWORD),
        full_name=DEMO_FULL_NAME,
        is_active=True,
        is_verified=True,  # Pre-verified for demo
    )

    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)

    print(f"Created demo user: {DEMO_EMAIL}")
    return demo_user


def main():
    """Main function to seed demo user."""
    print("\n" + "=" * 50)
    print("Zephyr AI Task Manager - Demo User Seeder")
    print("=" * 50 + "\n")

    db = SessionLocal()
    try:
        user = create_demo_user(db)

        if user:
            print("\n" + "-" * 50)
            print("DEMO CREDENTIALS:")
            print("-" * 50)
            print(f"  Email:    {DEMO_EMAIL}")
            print(f"  Password: {DEMO_PASSWORD}")
            print("-" * 50)
            print("\nYou can now login at: http://localhost:5173/login")
            print("=" * 50 + "\n")

    except Exception as e:
        print(f"Error creating demo user: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
