from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = ""
    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 720
    frontend_origin: str = "http://localhost:3000"

    # Supabase Storage (server-side only; the service role key must never reach the browser)
    supabase_url: str = ""
    supabase_service_role_key: str = ""

    # Optional LLM for smart search and admin insights. Any OpenAI-compatible
    # chat completions endpoint works. Without a key, rule-based fallbacks are used.
    llm_api_key: str = ""
    llm_base_url: str = "https://api.openai.com/v1"
    llm_model: str = "gpt-4o-mini"

    # Only read by seed_demo.py to verify the admin account. Keep the real values in .env.
    admin_email: str = ""
    admin_password: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins(self) -> list[str]:
        out = [o.strip().rstrip("/") for o in self.frontend_origin.split(",") if o.strip()]
        # localhost and 127.0.0.1 are the same machine in local dev; allow both spellings.
        for o in list(out):
            if "//localhost" in o:
                out.append(o.replace("//localhost", "//127.0.0.1"))
        return list(dict.fromkeys(out))


settings = Settings()
