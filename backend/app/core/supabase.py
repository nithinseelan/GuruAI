import os
from supabase import create_client, Client
from functools import lru_cache
from dotenv import load_dotenv

# Load .env at import time so uvicorn picks up variables in local dev
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY")

@lru_cache(maxsize=1)
def get_supabase() -> Client:
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        raise RuntimeError("Supabase environment variables are not set")
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
