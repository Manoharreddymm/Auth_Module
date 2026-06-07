from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, field_validator
from app.database.connection import get_db
from app.services.user_service import (
    get_user_by_email, get_user_by_id,
    mark_user_verified, update_password,
)
from app.services.email_token_service import (
    create_verification_token, get_verification_token, delete_verification_token,
    create_reset_token, get_reset_token, delete_reset_token,
)
from app.email.smtp import send_verification_email, send_password_reset_email
from app.schemas.user import UserResponse
from app.auth.password_utils import verify_password, hash_password
from app.auth.jwt_utils import create_access_token, create_refresh_token
from app.schemas.user import UserResponse
from app.auth.dependencies import get_current_user
from app.services.token_service import save_refresh_token, get_refresh_token, delete_refresh_token
from app.services.user_service import get_user_by_email, get_user_by_id
from datetime import datetime, timezone

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token : str
    token_type: str = "bearer"
    user: UserResponse

class RefreshRequest(BaseModel):
    refresh_token: str

class AccessTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LogoutRequest(BaseModel):
    refresh_token: str

class VerifyEmailRequest(BaseModel):
    token: str

class ResendVerificationRequest(BaseModel):
    email: EmailStr

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def strong(cls, v):
        if len(v) < 8 or not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Min 8 chars with uppercase, lowercase and digit")
        return v

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def strong(cls, v):
        if len(v) < 8 or not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Min 8 chars with uppercase, lowercase and digit")
        return v

@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db=Depends(get_db)):
    user = get_user_by_email(db, body.email)
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user["is_verified"]:
        code = create_verification_token(db, str(user["id"]))
        send_verification_email(user["email"], code)
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="email_not_verified")
    token = create_access_token(str(user["id"]), user["email"], user["role"], user["username"])
    refresh_token, expires_at = create_refresh_token()
    save_refresh_token(db, str(user["id"]), refresh_token, expires_at)
    return {"access_token": token, "refresh_token": refresh_token, "token_type": "bearer", "user": user}

@router.post("/refresh-token", response_model=AccessTokenResponse)
def refresh_token(body: RefreshRequest, db=Depends(get_db)):
    record = get_refresh_token(db, body.refresh_token)
    if not record:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    if record["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        delete_refresh_token(db, body.refresh_token)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    # new_access_token = create_access_token(str(record["user_id"]), user["email"], user["role"], user["username"])
    user = get_user_by_id(db, record["user_id"])
    new_access_token = create_access_token(str(user["id"]), user["email"], user["role"], user["username"])

    return {"access_token": new_access_token, "token_type": "bearer"}


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(body: LogoutRequest, db=Depends(get_db)):
    delete_refresh_token(db, body.refresh_token)
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    return current_user

# ------- Email Verification ------------------------------------------
@router.post("/verify-email", status_code=status.HTTP_200_OK)
def verify_email(body: VerifyEmailRequest, db=Depends(get_db)):
    record = get_verification_token(db, body.token)
    if not record:
        raise HTTPException(status_code=400, detail="Invalid verification code")
    if record["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        delete_verification_token(db, body.token)
        raise HTTPException(status_code=400, detail="Verification code expired")
    mark_user_verified(db, str(record["user_id"]))
    delete_verification_token(db, body.token)
    return {"message": "Email verified successfully"}

@router.post("/resend-verification", status_code=status.HTTP_200_OK)
def resend_verification(body: ResendVerificationRequest, db=Depends(get_db)):
    user = get_user_by_email(db, body.email)
    if user and not user["is_verified"]:
        code = create_verification_token(db, str(user["id"]))
        send_verification_email(user["email"], code)
    return {"message": "If that email exists and is unverified, a new code has been sent"}


# --------- Forgot/ Reset Password --------------------------------------------------------

@router.post("/forgot-password", status_code=status.HTTP_200_OK)
def forgot_password(body: ForgotPasswordRequest, db=Depends(get_db)):
    user = get_user_by_email(db, body.email)
    if user:
        code = create_reset_token(db, str(user["id"]))
        send_password_reset_email(user["email"], code)
    return {"message": "If that email exists, a reset code has been sent"}


@router.post("/reset-password", status_code=status.HTTP_200_OK)
def reset_password(body: ResetPasswordRequest, db=Depends(get_db)):
    record = get_reset_token(db, body.token)
    if not record:
        raise HTTPException(status_code=400, detail="Invalid reset code")
    if record["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        delete_reset_token(db, body.token)
        raise HTTPException(status_code=400, detail="Reset code expired")
    update_password(db, str(record["user_id"]), hash_password(body.new_password))
    delete_reset_token(db, body.token)
    return {"message": "Password reset successfully"}

# ── Change Password ───────────────────────────────────────────

@router.post("/change-password", status_code=status.HTTP_200_OK)
def change_password(body: ChangePasswordRequest, db=Depends(get_db), current_user=Depends(get_current_user)):
    if not verify_password(body.current_password, current_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    update_password(db, str(current_user["id"]), hash_password(body.new_password))
    return {"message": "Password changed successfully"}
