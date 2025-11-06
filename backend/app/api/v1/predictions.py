from fastapi import APIRouter, HTTPException
from datetime import datetime, timedelta
import random

router = APIRouter()

# Import mood storage from mood endpoint (in production, use database)
from app.api.v1.mood import mood_history_storage
from app.api.v1.reports import reports_cache

@router.get("/{user_id}")
async def get_predictions(user_id: str):
    """
    Get health predictions for user based on mood history and reports
    """
    try:
        # Get user's mood history
        mood_history = mood_history_storage.get(user_id, [])
        
        # Get user's reports
        user_reports = [r for r in reports_cache.values() if r.get('user_id') == user_id]
        
        # Calculate burnout risk based on mood trends
        burnout_risk = calculate_burnout_risk(mood_history)
        
        # Get trend direction
        trend = get_mood_trend(mood_history)
        
        # Generate explanation
        explanation = generate_prediction_explanation(burnout_risk, trend, mood_history, user_reports)
        
        # Generate recommendations
        recommendations = generate_health_recommendations(burnout_risk, mood_history, user_reports)
        
        return {
            "user_id": user_id,
            "burnout_risk": burnout_risk,
            "trend": trend,
            "explanation": explanation,
            "recommendations": recommendations,
            "last_updated": datetime.now().isoformat()
        }
        
    except Exception as e:
        print(f"Error getting predictions: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


def calculate_burnout_risk(mood_history: list) -> int:
    """Calculate burnout risk score (0-100) based on mood history"""
    if not mood_history:
        return 25  # Default low risk
    
    # Get recent moods (last 10)
    recent_moods = mood_history[-10:]
    
    # Count negative moods
    negative_count = sum(
        1 for m in recent_moods 
        if m['mood_label'].lower() in ['sad', 'stressed', 'anxious', 'tired']
    )
    
    # Calculate average mood score
    avg_score = sum(m['mood_score'] for m in recent_moods) / len(recent_moods)
    
    # Calculate risk
    negative_ratio = negative_count / len(recent_moods)
    
    # Risk formula
    risk = int((negative_ratio * 50) + ((100 - avg_score) * 0.3))
    
    return min(max(risk, 0), 100)  # Clamp between 0-100


def get_mood_trend(mood_history: list) -> str:
    """Get mood trend direction"""
    if len(mood_history) < 3:
        return "stable"
    
    # Compare recent vs older moods
    recent = mood_history[-5:]
    older = mood_history[-10:-5] if len(mood_history) >= 10 else mood_history[:-5]
    
    if not older:
        return "stable"
    
    recent_avg = sum(m['mood_score'] for m in recent) / len(recent)
    older_avg = sum(m['mood_score'] for m in older) / len(older)
    
    diff = recent_avg - older_avg
    
    if diff > 10:
        return "improving"
    elif diff < -10:
        return "declining"
    else:
        return "stable"


def generate_prediction_explanation(burnout_risk: int, trend: str, mood_history: list, reports: list) -> str:
    """Generate human-readable explanation"""
    explanations = []
    
    # Risk level explanation
    if burnout_risk < 30:
        explanations.append("Your burnout risk is low. Great job managing your stress!")
    elif burnout_risk < 60:
        explanations.append("Your burnout risk is moderate. Consider taking preventive measures.")
    else:
        explanations.append("Your burnout risk is high. Please prioritize self-care and rest.")
    
    # Trend explanation
    if trend == "improving":
        explanations.append("Your mood has been improving recently. Keep up the good work!")
    elif trend == "declining":
        explanations.append("Your mood has been declining. Consider stress management techniques.")
    else:
        explanations.append("Your mood has been relatively stable.")
    
    # Mood frequency
    if mood_history:
        recent_moods = mood_history[-7:]
        dominant_mood = max(set(m['mood_label'] for m in recent_moods), 
                           key=lambda x: sum(1 for m in recent_moods if m['mood_label'] == x))
        explanations.append(f"Your most common mood recently has been: {dominant_mood}.")
    
    return " ".join(explanations)


def generate_health_recommendations(burnout_risk: int, mood_history: list, reports: list) -> list:
    """Generate personalized health recommendations"""
    recommendations = []
    
    # Based on burnout risk
    if burnout_risk > 60:
        recommendations.append("🛌 Prioritize 7-8 hours of sleep per night")
        recommendations.append("🧘 Practice daily meditation or deep breathing")
        recommendations.append("👨‍⚕️ Consider speaking with a mental health professional")
    elif burnout_risk > 30:
        recommendations.append("⏰ Take regular breaks during work")
        recommendations.append("🚶 Get 30 minutes of physical activity daily")
        recommendations.append("📱 Limit screen time before bed")
    else:
        recommendations.append("✅ Maintain your current healthy habits")
        recommendations.append("🎯 Set achievable goals for the week")
        recommendations.append("🤝 Stay connected with friends and family")
    
    # Based on mood patterns
    if mood_history:
        recent_moods = [m['mood_label'].lower() for m in mood_history[-7:]]
        
        if 'anxious' in recent_moods or 'stressed' in recent_moods:
            recommendations.append("🧠 Try stress management techniques like journaling")
        
        if 'tired' in recent_moods:
            recommendations.append("💤 Improve sleep hygiene: dark room, cool temperature")
    
    # Based on reports
    if reports:
        recommendations.append("📊 Review your recent lab results with your doctor")
    
    return recommendations[:5]  # Top 5 recommendations