"""
Gemini Text service for chat and analysis
"""
import google.generativeai as genai
from app.config import settings

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

# Store chat sessions (in production, use database)
chat_sessions = {}


async def chat_with_context(user_id: str, message: str, health_context: dict = None):
    """
    Chat with Gemini AI with optional health context
    """
    try:
        # Initialize chat model with correct model name
        model = genai.GenerativeModel('models/gemini-2.0-flash')  # ✅ THIS ONE EXISTS!
        
        # Get or create chat session
        if user_id not in chat_sessions:
            # Create new chat with system prompt
            system_prompt = """
You are a helpful health assistant for WellView app. You help users understand their medical reports and provide general health guidance.

IMPORTANT RULES:
- You are NOT a doctor and cannot provide medical diagnoses
- Always suggest consulting a doctor for serious concerns
- Be empathetic and encouraging
- Provide evidence-based general health information
- If user has abnormal test results, acknowledge concerns but recommend professional medical advice

Keep responses concise (2-3 paragraphs max).
"""
            chat = model.start_chat(history=[])
            chat_sessions[user_id] = {
                "chat": chat,
                "system_prompt": system_prompt
            }
        
        session = chat_sessions[user_id]
        chat = session["chat"]
        
        # Add health context if provided
        if health_context:
            context_message = f"\nUser's Health Context:\n{format_health_context(health_context)}\n\nUser Question: {message}"
        else:
            context_message = message
        
        # Add system prompt to first message
        if len(chat.history) == 0:
            full_message = f"{session['system_prompt']}\n\n{context_message}"
        else:
            full_message = context_message
        
        # Send message and get response
        response = chat.send_message(full_message)
        
        return {
            "response": response.text,
            "has_context": health_context is not None
        }
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error in chat: {error_msg}")
        return {
            "response": f"Sorry, I encountered an error: {error_msg}. Please try again.",
            "has_context": False
        }


def format_health_context(context: dict) -> str:
    """Format health context for chat"""
    parts = []
    
    if "recent_reports" in context:
        parts.append("Recent Test Results:")
        for report in context["recent_reports"]:
            parts.append(f"- {report.get('type', 'Report')}: {report.get('summary', 'No summary')}")
    
    if "abnormal_values" in context:
        parts.append("\nAbnormal Values:")
        for value in context["abnormal_values"]:
            parts.append(f"- {value.get('name')}: {value.get('flag')} ({value.get('value')} {value.get('unit')})")
    
    return "\n".join(parts) if parts else "No health context available"


async def clear_chat_history(user_id: str):
    """Clear chat history for user"""
    if user_id in chat_sessions:
        del chat_sessions[user_id]
    return {"message": "Chat history cleared"}