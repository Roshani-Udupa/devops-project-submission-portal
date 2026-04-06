import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import bcrypt

import models
from database import SessionLocal  

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

async def seed_data():
    async with SessionLocal() as db: 
        # Check if admin already exists
        result = await db.execute(
            select(models.User).where(models.User.email == "admin@example.com")
        )
        existing_admin = result.scalars().first()

        if existing_admin:
            print("Users already seeded.")
            return

        print("Seeding database with dummy users...")

        dummy_users = [
            models.User(
                email="admin@example.com",
                hashed_password=get_password_hash("admin123"),
                role="admin",
                is_active=True,
                needs_password_setup=False
            ),
            models.User(
                email="student1@example.com",
                hashed_password=get_password_hash("student123"),
                role="student",
                is_active=True,
                needs_password_setup=False
            ),
            models.User(
                email="student2@example.com",
                hashed_password=get_password_hash("student123"),
                role="student",
                is_active=True,
                needs_password_setup=False
            ),
            models.User(
                email="guide1@example.com",
                hashed_password=get_password_hash("guide123"),
                role="guide",
                is_active=True,
                needs_password_setup=False
            ),
            models.User(
                email="guide2@example.com",
                hashed_password=get_password_hash("guide123"),
                role="guide",
                is_active=True,
                needs_password_setup=False
            ),
            models.User(
                email="evaluator1@example.com",
                hashed_password=get_password_hash("evaluator123"),
                role="evaluator",
                is_active=True,
                needs_password_setup=False
            ),
        ]

        db.add_all(dummy_users)
        await db.commit()

        print("Successfully added dummy users:")
        for u in dummy_users:
            print(f"- {u.email} (Role: {u.role})")

async def main():
    await seed_data()

if __name__ == "__main__":
    asyncio.run(main())