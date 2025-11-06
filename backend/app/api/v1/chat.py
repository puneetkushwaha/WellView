from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.gemini_text import chat_with_context, clear_chat_history

router = APIRouter()

@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat with AI health assistant
    Supports contextual conversations about health reports
    """
    try:
        # Get user context (for now, static; in production, fetch from DB)
        user_context = None
        
        if request.context:
            user_context = request.context
        
        # Send to Gemini
        result = await chat_with_context(
            user_id=request.user_id or "demo-user",
            message=request.message,
            health_context=user_context
        )
        
        return ChatResponse(
            response=result["response"],
            references=["Always consult a healthcare professional for medical advice"]
        )
        
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/history/{user_id}")
async def delete_chat_history(user_id: str):
    """
    Clear chat history for user
    """
    try:
        result = await clear_chat_history(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))