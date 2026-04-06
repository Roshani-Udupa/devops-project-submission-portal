from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import timedelta

import models
import schemas
from database import get_db
from tokens import verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=schemas.Token)
async def login(credentials: schemas.UserLogin, db: AsyncSession = Depends(get_db)):
    # Fetch user from database
    result = await db.execute(select(models.User).where(models.User.email == credentials.email))
    user = result.scalars().first()
    
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Generate tokens
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role}, 
        expires_delta=access_token_expires
    )
    
    project_id = None
    if user.role == "student":
        stmt = (
            select(models.Team.project_id)
            .join(models.TeamMember, models.Team.id == models.TeamMember.team_id)
            .where(models.TeamMember.user_id == user.id)
        )
        res = await db.execute(stmt)
        project_id = res.scalar()
    
    return {
        "access_token": access_token,
        "refresh_token": access_token, # Using same for simplicity or generate separate one
        "token_type": "bearer",
        "role": user.role,
        "needs_password_setup": user.needs_password_setup,
        "project_id": project_id
    }