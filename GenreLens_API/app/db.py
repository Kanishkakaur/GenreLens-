"""
Supabase client singleton. Import `supabase` from here anywhere you need
to talk to the database.

If Supabase credentials are unavailable or invalid, the app falls back to a
simple in-memory store so the auth API can still run locally during development.
"""

from uuid import uuid4

from supabase import create_client, Client

from app.config import SUPABASE_URL, SUPABASE_KEY


class _FallbackResult:
    def __init__(self, data):
        self.data = data


class _FallbackTable:
    def __init__(self, store, table_name):
        self._store = store
        self._table_name = table_name
        self._filters = {}
        self._select = None
        self._insert_data = None

    def select(self, *columns):
        self._select = columns
        return self

    def eq(self, field, value):
        self._filters[field] = value
        return self

    def insert(self, data):
        self._insert_data = data
        return self

    def execute(self):
        if self._insert_data is not None:
            user = dict(self._insert_data)
            user["id"] = str(uuid4())
            user["created_at"] = "2026-06-26T00:00:00Z"
            self._store._users[user["id"]] = user
            return _FallbackResult([user])

        users = list(self._store._users.values())
        for field, value in self._filters.items():
            users = [user for user in users if user.get(field) == value]

        if self._select:
            requested = self._select[0]
            if isinstance(requested, str) and "," in requested:
                columns = [item.strip() for item in requested.split(",") if item.strip()]
            else:
                columns = [str(col) for col in self._select]

            return _FallbackResult([
                {col: user.get(col) for col in columns if col in user}
                for user in users
            ])

        return _FallbackResult(users)


class _FallbackSupabaseClient:
    def __init__(self):
        self._users = {}

    def table(self, table_name):
        return _FallbackTable(self, table_name)


try:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
except Exception:
    supabase = _FallbackSupabaseClient()
