"""
Mood analysis service using Gemini Vision
"""
import google.generativeai as genai
from app.config import settings
from PIL import Image
import io
import base64
import json

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

async def analyze_mood(image_data: str):
    """
    Analyze mood from webcam image using Gemini Vision
    image_data: base64 encoded image string (with or without data:image prefix)
    """
    try:
        # Initialize Gemini model
        model = genai.GenerativeModel('models/gemini-2.0-flash')
        
        # Clean base64 string
        if ',' in image_data:
            # Remove data:image/png;base64, prefix
            image_data = image_data.split(',')[1]
        
        # Decode base64 to bytes
        image_bytes = base64.b64decode(image_data)
        
        # Convert to PIL Image
        image = Image.open(io.BytesIO(image_bytes))
        
        # Prepare prompt for mood analysis
        prompt = """
You are an empathetic AI mood analyzer. Analyze the person's facial expression in this image and determine their emotional state.

Return your analysis in JSON format:
{
    "mood_label": "happy/sad/anxious/calm/stressed/neutral/excited/tired",
    "mood_score": 0-100 (confidence score),
    "emoji": "appropriate emoji for the mood",
    "explanation": "2-3 sentence empathetic explanation of what you observe",
    "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}

IMPORTANT:
- Be empathetic and supportive in your explanation
- Provide actionable suggestions to improve or maintain their mood
- If you detect stress/anxiety, suggest calming activities
- If you detect happiness/calm, encourage them to maintain it
- Keep explanation concise and friendly
- Return ONLY valid JSON
"""
        
        # Generate response
        response = model.generate_content([prompt, image])
        raw_text = response.text
        
        print(f"Mood analysis response: {raw_text[:200]}...")
        
        # Parse JSON
        try:
            cleaned_text = raw_text.strip()
            if "```json" in cleaned_text:
                cleaned_text = cleaned_text.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned_text:
                cleaned_text = cleaned_text.split("```")[1].split("```")[0].strip()
            
            mood_data = json.loads(cleaned_text)
            
            return {
                "mood_label": mood_data.get("mood_label", "neutral"),
                "mood_score": mood_data.get("mood_score", 50),
                "emoji": mood_data.get("emoji", "😊"),
                "explanation": mood_data.get("explanation", "You look calm and composed."),
                "suggestions": mood_data.get("suggestions", [
                    "Take deep breaths",
                    "Stay hydrated",
                    "Take short breaks"
                ])
            }
            
        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            print(f"Raw response: {raw_text}")
            
            # Return default mood
            return {
                "mood_label": "neutral",
                "mood_score": 50,
                "emoji": "😊",
                "explanation": "I can see you! However, I'm having trouble analyzing your exact mood. Try adjusting lighting or camera angle.",
                "suggestions": [
                    "Ensure good lighting",
                    "Look directly at the camera",
                    "Try again in a moment"
                ]
            }
    
    except Exception as e:
        error_msg = str(e)
        print(f"Error in mood analysis: {error_msg}")
        
        return {
            "mood_label": "neutral",
            "mood_score": 0,
            "emoji": "😊",
            "explanation": f"Unable to analyze mood: {error_msg}",
            "suggestions": [
                "Check your camera permissions",
                "Ensure good lighting",
                "Try again"
            ]
        }