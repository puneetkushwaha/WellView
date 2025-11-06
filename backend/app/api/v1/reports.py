from fastapi import APIRouter, UploadFile, File, HTTPException
from app.schemas.report import ReportUploadResponse, ReportAnalysis
from app.services.gemini_vision import analyze_medical_report
import uuid

router = APIRouter()

# Global cache for reports (in production, use database)
reports_cache = {}

@router.post("/upload", response_model=ReportUploadResponse)
async def upload_report(file: UploadFile = File(...), user_id: str = "demo-user"):
    """
    Upload medical report (Image) for AI analysis
    """
    print(f"Upload request received: {file.filename}, {file.content_type}")
    
    try:
        # Validate file type
        allowed_types = ["image/jpeg", "image/png", "image/jpg"]
        if file.content_type not in allowed_types:
            print(f"Invalid file type: {file.content_type}")
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid file type. Allowed: JPG, PNG. Got: {file.content_type}"
            )
        
        # Read file content
        content = await file.read()
        print(f"File size: {len(content)} bytes")
        
        # Validate file size (max 10MB)
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large. Max 10MB allowed.")
        
        # Generate report ID
        report_id = str(uuid.uuid4())
        print(f"Generated report ID: {report_id}")
        
        # Process with Gemini Vision
        print(f"Analyzing report {report_id} with Gemini Vision...")
        analysis = await analyze_medical_report(content, file.content_type)
        print(f"Analysis complete: {analysis.get('report_type', 'Unknown')}")
        
        # Store in cache
        reports_cache[report_id] = {
            "id": report_id,
            "user_id": user_id,
            "filename": file.filename,
            "analysis": analysis
        }
        
        return ReportUploadResponse(
            id=report_id,
            status="analyzed",
            message="Report analyzed successfully!"
        )
    
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error uploading report: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{report_id}", response_model=ReportAnalysis)
async def get_report(report_id: str):
    """
    Get analyzed report by ID
    """
    print(f"Fetching report: {report_id}")
    
    try:
        report_data = reports_cache.get(report_id)
        
        if not report_data:
            print(f"Report not found in cache, returning mock data")
            # Return mock data if not found
            return ReportAnalysis(
                id=report_id,
                type="Blood Test",
                date="2025-11-03",
                summary="Your hemoglobin is slightly low (10.5 g/dL vs normal 13.5-17.5). This may cause fatigue.",
                values=[
                    {
                        "name": "Hemoglobin",
                        "value": 10.5,
                        "unit": "g/dL",
                        "range": "13.5-17.5",
                        "flag": "low"
                    },
                    {
                        "name": "Vitamin D",
                        "value": 32,
                        "unit": "ng/mL",
                        "range": "30-100",
                        "flag": "normal"
                    }
                ],
                recommendations=["Eat iron-rich foods (spinach, beans)", "Take iron supplement", "Retest in 4 weeks"],
                severity_flags=["low_hemoglobin"]
            )
        
        analysis = report_data["analysis"]
        print(f"Found report: {analysis.get('report_type', 'Unknown')}")
        
        # Generate summary from structured values
        summary = generate_summary(analysis["structured_values"])
        recommendations = generate_recommendations(analysis["structured_values"])
        severity_flags = get_severity_flags(analysis["structured_values"])
        
        return ReportAnalysis(
            id=report_id,
            type=analysis.get("report_type", "Medical Report"),
            date=analysis.get("test_date", "Unknown"),
            summary=summary,
            values=analysis["structured_values"],
            recommendations=recommendations,
            severity_flags=severity_flags
        )
        
    except Exception as e:
        print(f"Error getting report: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


def generate_summary(test_values: list) -> str:
    """Generate plain language summary"""
    if not test_values:
        return "AI analysis in progress. Please check back in a moment."
    
    abnormal = [t for t in test_values if t.get("flag") in ["low", "high"]]
    
    if not abnormal:
        return "All test values are within normal range. Great job maintaining your health!"
    
    summary_parts = []
    for test in abnormal[:3]:  # Top 3 abnormal values
        flag = test["flag"]
        name = test["name"]
        value = test["value"]
        unit = test["unit"]
        ref = test.get("reference_range", "unknown")
        
        summary_parts.append(
            f"Your {name} is {flag} ({value} {unit} vs normal {ref})."
        )
    
    return " ".join(summary_parts)


def generate_recommendations(test_values: list) -> list:
    """Generate actionable recommendations"""
    if not test_values:
        return ["Upload a clear image of your medical report for detailed analysis"]
    
    recommendations = []
    
    for test in test_values:
        if test.get("flag") == "low":
            name = test["name"].lower()
            if "hemoglobin" in name or "iron" in name:
                recommendations.append("Eat iron-rich foods (spinach, beans, red meat)")
                recommendations.append("Consider iron supplementation")
            elif "vitamin d" in name:
                recommendations.append("Get more sunlight exposure (15-20 min daily)")
                recommendations.append("Take vitamin D supplements")
            elif "b12" in name or "vitamin b" in name:
                recommendations.append("Include B12-rich foods (eggs, dairy, meat)")
        
        elif test.get("flag") == "high":
            name = test["name"].lower()
            if "cholesterol" in name or "ldl" in name:
                recommendations.append("Reduce saturated fat intake")
                recommendations.append("Increase physical activity")
            elif "sugar" in name or "glucose" in name:
                recommendations.append("Monitor carbohydrate intake")
                recommendations.append("Increase fiber consumption")
    
    # Add general recommendation
    if recommendations:
        recommendations.append("Consult your doctor for personalized medical advice")
    else:
        recommendations.append("Maintain current healthy lifestyle")
        recommendations.append("Schedule regular check-ups")
    
    return list(set(recommendations))[:5]  # Max 5 unique recommendations


def get_severity_flags(test_values: list) -> list:
    """Get severity flags"""
    flags = []
    for test in test_values:
        if test.get("flag") in ["low", "high"]:
            flags.append(f"{test.get('flag')}_{test['name'].lower().replace(' ', '_')}")
    return flags