"""
Supabase database client
"""
from app.config import settings

# TODO: Initialize Supabase client
# from supabase import create_client, Client
# supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

async def save_report(data: dict):
    """Save report to database"""
    pass

async def get_report(report_id: str):
    """Get report from database"""
    pass