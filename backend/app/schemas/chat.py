from pydantic import BaseModel
from typing import Optional, List

class ChatRequest(BaseModel):
    message: str
    user_id: Optional[str] = "demo-user"
    context: Optional[dict] = None  # Health context (reports, symptoms, etc.)

class ChatResponse(BaseModel):
    response: str
    references: Optional[List[str]] = None