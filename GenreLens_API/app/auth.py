"""
Registration and login routes.

Users are stored in a Supabase Postgres table called `users`:

    create table users (
      id uuid primary key default gen_random_uuid(),
      email text unique not null,
      password_hash text not null,
      full_name text,
      created_at timestamptz default now()
    );

We talk to this table through the Supabase client (REST API), not raw SQL.
"""

from fastapi import APIRouter, HTTPException, status

from app.db import supabase
from app.schemas import RegisterRequest, LoginRequest, TokenResponse, UserOut
from app.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    # Check if email is already taken
    existing = (
        supabase.table("users")
        .select("id")
        .eq("email", payload.email)
        .execute()
    )
    if existing.data:
        raise HTTPException(status_code=400, detail="Email is already registered.")

    password_hash = hash_password(payload.password)

    insert_result = (
        supabase.table("users")
        .insert(
            {
                "email": payload.email,
                "password_hash": password_hash,
                "full_name": payload.full_name,
            }
        )
        .execute()
    )

    if not insert_result.data:
        raise HTTPException(status_code=500, detail="Failed to create user.")

    new_user = insert_result.data[0]

    token = create_access_token({"sub": new_user["id"], "email": new_user["email"]})

    return TokenResponse(
        access_token=token,
        user=UserOut(
            id=new_user["id"],
            email=new_user["email"],
            full_name=new_user.get("full_name"),
        ),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    result = (
        supabase.table("users")
        .select("id, email, password_hash, full_name")
        .eq("email", payload.email)
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user = result.data[0]

    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token({"sub": user["id"], "email": user["email"]})

    return TokenResponse(
        access_token=token,
        user=UserOut(
            id=user["id"],
            email=user["email"],
            full_name=user.get("full_name"),
        ),
    )
