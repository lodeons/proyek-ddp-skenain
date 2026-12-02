import hashlib
import os
import secrets
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel

from backend.database import get_db, seed_starter_data

try:
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token
    GOOGLE_LIB_READY = True
except ImportError:
    GOOGLE_LIB_READY = False

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class SignUpPayload(BaseModel):
    name: str
    email: str
    password: str
    seed_demo_wardrobe: bool = True


class LoginPayload(BaseModel):
    email: str
    password: str


class GoogleAuthPayload(BaseModel):
    credential: Optional[str] = None
    demo_name: Optional[str] = "Alya Pratama"
    demo_email: Optional[str] = "alya@skenain.studio"


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return f"{salt}{dk.hex()}"


def verify_password(password: str, stored: Optional[str]) -> bool:
    if not stored or "$" not in stored:
        return False
    salt, expected = stored.split("$", 1)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return secrets.compare_digest(dk.hex(), expected)


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    with get_db() as conn:
        conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, user_id))
    return token


def get_optional_user(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    with get_db() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.name, u.email, u.auth_provider, u.avatar_url
            FROM users u
            JOIN sessions s ON s.user_id = u.id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
    return dict(row) if row else None


def require_user(user: Optional[dict] = Depends(get_optional_user)) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail="Please log in to continue.")
    return user


def _build_auth_response(user_row: dict, token: str):
    with get_db() as conn:
        profile = conn.execute(
            "SELECT user_id FROM style_profiles WHERE user_id = ?", (user_row["id"],)
        ).fetchone()
    return {
        "token": token,
        "user": {
            "id": user_row["id"],
            "name": user_row["name"],
            "email": user_row["email"],
            "initial": (user_row["name"][0] if user_row["name"] else "S").upper(),
            "auth_provider": user_row.get("auth_provider", "local"),
        },
        "has_profile": profile is not None,
    }


@router.post("/signup")
def signup(payload: SignUpPayload):
    email = payload.email.strip().lower()
    name = payload.name.strip() or email.split("@")[0].title()
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    with get_db() as conn:
        exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if exists:
            raise HTTPException(status_code=400, detail="Email is already registered.")
        cur = conn.execute(
            "INSERT INTO users (name, email, password_hash, auth_provider) VALUES (?, ?, ?, 'local')",
            (name, email, hash_password(payload.password)),
        )
        user_id = cur.lastrowid

    if payload.seed_demo_wardrobe:
        seed_starter_data(user_id)

    token = create_session(user_id)
    return _build_auth_response({"id": user_id, "name": name, "email": email, "auth_provider": "local"}, token)


@router.post("/login")
def login(payload: LoginPayload):
    email = payload.email.strip().lower()
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not row or not verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_session(row["id"])
    return _build_auth_response(dict(row), token)


@router.post("/google")
def google_auth(payload: GoogleAuthPayload):
    email = None
    name = None
    avatar = None

    if payload.credential and GOOGLE_CLIENT_ID and GOOGLE_LIB_READY:
        try:
            info = id_token.verify_oauth2_token(
                payload.credential, google_requests.Request(), GOOGLE_CLIENT_ID
            )
            email = info["email"].lower()
            name = info.get("name", email.split("@")[0].title())
            avatar = info.get("picture")
        except Exception:
            raise HTTPException(status_code=401, detail="Google token verification failed.")
    else:
        email = (payload.demo_email or "alya@skenain.studio").strip().lower()
        name = (payload.demo_name or "Alya Pratama").strip()

    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not row:
            cur = conn.execute(
                "INSERT INTO users (name, email, auth_provider, avatar_url) VALUES (?, ?, 'google', ?)",
                (name, email, avatar),
            )
            user_id = cur.lastrowid
            is_new = True
        else:
            user_id = row["id"]
            name = row["name"]
            is_new = False

    if is_new:
        seed_starter_data(user_id)

    token = create_session(user_id)
    return _build_auth_response(
        {"id": user_id, "name": name, "email": email, "auth_provider": "google"}, token
    )


@router.post("/logout")
def logout(authorization: Optional[str] = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        with get_db() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
    return {"status": "logged_out"}


@router.get("/me")
def me(user: dict = Depends(require_user)):
    with get_db() as conn:
        profile = conn.execute(
            "SELECT * FROM style_profiles WHERE user_id = ?", (user["id"],)
        ).fetchone()
    return {
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "initial": (user["name"][0] if user["name"] else "S").upper(),
            "auth_provider": user["auth_provider"],
        },
        "has_profile": profile is not None,
    }
