from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # API
    PROJECT_NAME: str = "WellView API"
    API_V1_STR: str = "/api/v1"
    
    # CORS
    CORS_ORIGINS: str = "http://localhost:3000"
    
    # Supabase (Optional for now)
    SUPABASE_URL: str = "https://placeholder.supabase.co"
    SUPABASE_KEY: str = "placeholder-key"
    SUPABASE_SERVICE_KEY: Optional[str] = None
    
    # Google Gemini AI (Optional for now)
    GEMINI_API_KEY: str = "placeholder-key"
    
    # Google Cloud (Vertex AI)
    VERTEX_PROJECT_ID: Optional[str] = None
    VERTEX_LOCATION: str = "us-central1"
    
    # Security
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    
    # Environment
    ENVIRONMENT: str = "development"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        # Allow missing .env file
        extra = "ignore"

settings = Settings()