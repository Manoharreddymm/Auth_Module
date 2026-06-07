import uuid
from fastapi import APIRouter, Depends, status
from app.database.connection import get_db
from app.schemas.user import UserCreate, UserResponse
from app.services import user_service
from app.services.email_token_service import create_verification_token
from app.email.smtp import send_verification_email

router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/register",response_model=UserResponse,status_code=status.HTTP_201_CREATED,summary="Register a new user",)
def register_user(user_data: UserCreate, db=Depends(get_db)):
    user = user_service.create_user(db, user_data)
    code = create_verification_token(db, str(user["id"]))
    send_verification_email(user["email"],code)
    return user

@router.get("/{user_id}",response_model=UserResponse,summary="Retrieve a user by ID",)
def get_user(user_id: uuid.UUID, db=Depends(get_db)):
    return user_service.get_user_by_id(db, user_id)
