from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MoodScanRequest(BaseModel):
    image_data: str  # base64 encoded image
    user_id: Optional[str] = "demo-user"

class MoodScanResponse(BaseModel):
    mood_label: str
    mood_score: int
    emoji: str
    explanation: str
    suggestions: List[str] = []
    timestamp: Optional[datetime] = None

class MoodHistoryItem(BaseModel):
    mood_label: str
    mood_score: int
    emoji: str
    timestamp: datetime

class MoodHistory(BaseModel):
    user_id: str
    moods: List[MoodHistoryItem]