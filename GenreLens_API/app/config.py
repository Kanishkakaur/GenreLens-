"""
Centralized configuration, loaded from environment variables (.env file).
"""

import os
from dotenv import load_dotenv

load_dotenv()  # reads .env in the project root if present


def _require(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(
            f"Missing required environment variable: {name}. "
            f"Add it to your .env file (see .env.example)."
        )
    return value


# --- Supabase ---------------------------------------------------------------
SUPABASE_URL = _require("SUPABASE_URL")
SUPABASE_KEY = _require("SUPABASE_KEY")  # use the service_role key (server-side only)

# --- JWT ---------------------------------------------------------------------
JWT_SECRET = _require("JWT_SECRET")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
