from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import List

import models
import schemas
from database import get_db
import bcrypt

router = APIRouter(prefix="/admin", tags=["admin"])

def generate_password(email: str) -> str:
    username = email.split("@")[0]
    plain_password = f"{username}123"
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain_password.encode('utf-8'), salt).decode('utf-8')

@router.get("/project-id", response_model=dict)
async def get_next_project_id(db: AsyncSession = Depends(get_db)):
    # Using max(id) instead of count to handle deleted rows or conflicts
    result = await db.execute(select(func.max(models.Team.id)))
    max_id = result.scalar() or 0
    return {"next_id": str(max_id + 1)}

@router.post("/teams", response_model=dict)
async def create_team(team: schemas.TeamCreate, db: AsyncSession = Depends(get_db)):

    for idx, student_email in enumerate(team.student_emails):
        if not student_email: continue
        result = await db.execute(select(models.User).where(models.User.email == student_email, models.User.role == "student"))
        existing_student = result.scalars().first()
        
        if existing_student:
             member_check = await db.execute(select(models.TeamMember).where(models.TeamMember.user_id == existing_student.id))
             if member_check.scalars().first():
                 raise HTTPException(status_code=400, detail=f"Student {idx + 1} already exists in another team.")
       
    max_id_result = await db.execute(select(func.max(models.Team.id)))
    safe_max_id = max_id_result.scalar() or 0
    safe_project_id = str(safe_max_id + 1)
    
    new_team = models.Team(project_id=safe_project_id)
    db.add(new_team)
    await db.flush()

    async def get_or_create_user(email: str, role: str):
        result = await db.execute(select(models.User).where(models.User.email == email))
        user = result.scalars().first()
        if not user:
            name = email.split('@')[0]
            user = models.User(
                name=name,
                email=email,
                hashed_password=generate_password(email),
                role=role,
                is_active=True,
                needs_password_setup=True
            )
            db.add(user)
            await db.flush()
        return user

    guide_user = await get_or_create_user(team.guide_email, "guide")
    db.add(models.TeamMember(team_id=new_team.id, user_id=guide_user.id, role_in_team="guide"))

    evaluator_user = await get_or_create_user(team.evaluator_email, "evaluator")
    db.add(models.TeamMember(team_id=new_team.id, user_id=evaluator_user.id, role_in_team="evaluator"))

    for student_email in team.student_emails:
        if student_email:
            student_user = await get_or_create_user(student_email, "student")
            db.add(models.TeamMember(team_id=new_team.id, user_id=student_user.id, role_in_team="student"))

    await db.commit()
    return {"message": "Team created successfully", "team_id": new_team.id}

@router.get("/teams", response_model=List[schemas.TeamResponse])
async def get_all_teams(db: AsyncSession = Depends(get_db)):
    """
    Returns a list of all teams with their members.
    Currently, since no teams exist, this will return an empty list which the frontend handles.
    """
    result = await db.execute(select(models.Team))
    teams = result.scalars().all()
    
    team_responses = []
    for team in teams:
        members_stmt = (
            select(models.TeamMember, models.User)
            .join(models.User, models.TeamMember.user_id == models.User.id)
            .where(models.TeamMember.team_id == team.id)
        )
        members_result = await db.execute(members_stmt)
        
        member_data = []
        for team_member, user in members_result:
            member_data.append({
                "user_id": user.id,
                "name": user.name or "Unknown",
                "role_in_team": team_member.role_in_team
            })
            
        team_responses.append({
            "id": team.id,
            "project_id": team.project_id,
            "members": member_data
        })
        
    return team_responses