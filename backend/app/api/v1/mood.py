from fastapi import APIRouter, HTTPException
from app.schemas.mood import MoodScanRequest, MoodScanResponse, MoodHistory, MoodHistoryItem
from app.services.mood_analyzer import analyze_mood
from datetime import datetime

router = APIRouter()

# In-memory storage for mood history (in production, use database)
mood_history_storage = {}

@router.post("/scan", response_model=MoodScanResponse)
async def scan_mood(request: MoodScanRequest):
    """
    Analyze mood from webcam image
    """
    try:
        print(f"Mood scan request from user: {request.user_id}")
        
        # Analyze mood
        result = await analyze_mood(request.image_data)
        
        # Store in history
        user_id = request.user_id or "demo-user"
        if user_id not in mood_history_storage:
            mood_history_storage[user_id] = []
        
        mood_history_storage[user_id].append({
            "mood_label": result["mood_label"],
            "mood_score": result["mood_score"],
            "emoji": result["emoji"],
            "timestamp": datetime.now()
        })
        
        # Keep only last 100 entries
        if len(mood_history_storage[user_id]) > 100:
            mood_history_storage[user_id] = mood_history_storage[user_id][-100:]
        
        return MoodScanResponse(
            mood_label=result["mood_label"],
            mood_score=result["mood_score"],
            emoji=result["emoji"],
            explanation=result["explanation"],
            suggestions=result.get("suggestions", []),
            timestamp=datetime.now()
        )
        
    except Exception as e:
        print(f"Error in mood scan endpoint: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{user_id}", response_model=MoodHistory)
async def get_mood_history(user_id: str):
    """
    Get mood history for user
    """
    try:
        history = mood_history_storage.get(user_id, [])
        
        return MoodHistory(
            user_id=user_id,
            moods=history[-20:]  # Last 20 entries
        )
        
    except Exception as e:
        print(f"Error getting mood history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/history/{user_id}")
async def clear_mood_history(user_id: str):
    """
    Clear mood history for user
    """
    if user_id in mood_history_storage:
        mood_history_storage[user_id] = []
    return {"message": "Mood history cleared"}