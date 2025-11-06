from fastapi import APIRouter
from app.api.v1 import reports, mood, chat, predictions

api_router = APIRouter()

api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(mood.router, prefix="/mood", tags=["mood"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(predictions.router, prefix="/predictions", tags=["predictions"])