from pydantic import BaseModel
from typing import Optional, List

class UserLogin(BaseModel):
    name: str  # User will enter their name during login
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    role: str
    needs_password_setup: bool
    project_id: Optional[str] = None

class PasswordSetup(BaseModel):
    email: str
    old_password: str
    new_password: str

class TeamMemberBase(BaseModel):
    user_id: int
    name: str # Populated from User table
    role_in_team: str

class TeamResponse(BaseModel):
    id: int
    project_id: str
    members: List[TeamMemberBase] = []

    class Config:
        orm_mode = True

class TeamCreate(BaseModel):
    project_id: str
    guide_email: str
    evaluator_email: str
    student_emails: List[str] 
