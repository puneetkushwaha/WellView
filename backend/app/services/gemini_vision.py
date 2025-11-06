"""
Gemini Vision service for medical report OCR
"""
import google.generativeai as genai
from app.config import settings
from PIL import Image
import io
import json

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

async def analyze_medical_report(content: bytes, content_type: str):
    """
    Analyze medical report image using Gemini Vision API
    Currently supports: JPG, PNG images only
    """
    try:
        # Use gemini-2.0-flash which supports both text and vision
        model = genai.GenerativeModel('models/gemini-2.0-flash')
        
        # Convert bytes to PIL Image
        image = Image.open(io.BytesIO(content))
        
        # Prepare prompt for medical report extraction
        prompt = """
You are a medical report analyzer. Analyze this medical report image and extract the following information in JSON format:

{
    "report_type": "Blood Test / TB Test / Lipid Panel / X-Ray / etc",
    "test_date": "YYYY-MM-DD or Unknown",
    "tests": [
        {
            "name": "Test Name",
            "value": "numeric value OR string like 'Detected', 'Positive', etc",
            "unit": "unit (or 'N/A' if not applicable)",
            "reference_range": "min-max (or 'N/A' if not applicable)",
            "flag": "low/normal/high/positive/negative/detected"
        }
    ]
}

IMPORTANT RULES:
- Extract ALL visible test parameters from the report
- For numeric tests: use numbers for value, determine low/normal/high from reference range
- For qualitative tests (like TB, pregnancy): use strings like "Detected", "Positive", etc for value
- If reference_range is not visible or not applicable, use "N/A"
- If unit is not applicable (like for Detected/Not Detected), use "N/A"
- For qualitative results, use flags: "detected", "positive", "negative", "normal"
- Return ONLY valid JSON, no markdown formatting
- If you cannot read the report clearly, return empty tests array

Example for numeric test:
{"name": "Hemoglobin", "value": "12.5", "unit": "g/dL", "reference_range": "13-17", "flag": "low"}

Example for qualitative test:
{"name": "TB PCR", "value": "Detected", "unit": "N/A", "reference_range": "N/A", "flag": "detected"}
"""
        
        # Generate response
        response = model.generate_content([prompt, image])
        raw_text = response.text
        
        print(f"Gemini Response: {raw_text[:500]}...")  # Debug log
        
        # Parse JSON from response
        try:
            # Remove markdown code blocks if present
            cleaned_text = raw_text.strip()
            if "```json" in cleaned_text:
                cleaned_text = cleaned_text.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned_text:
                cleaned_text = cleaned_text.split("```")[1].split("```")[0].strip()
            
            structured_data = json.loads(cleaned_text)
            
            # Validate and clean test values
            tests = structured_data.get("tests", [])
            cleaned_tests = []
            
            for test in tests:
                # Ensure all required fields exist
                cleaned_test = {
                    "name": test.get("name", "Unknown Test"),
                    "value": test.get("value", "Unknown"),
                    "unit": test.get("unit", "N/A"),
                    "range": test.get("reference_range", "N/A"),  # Map to 'range' field
                    "flag": test.get("flag", "normal")
                }
                cleaned_tests.append(cleaned_test)
            
            return {
                "raw_text": raw_text,
                "structured_values": cleaned_tests,
                "report_type": structured_data.get("report_type", "Medical Report"),
                "test_date": structured_data.get("test_date", "Unknown")
            }
            
        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            print(f"Raw response: {raw_text}")
            
            # Return error structure
            return {
                "raw_text": raw_text,
                "structured_values": [],
                "report_type": "Unable to parse",
                "test_date": "Unknown",
                "error": "Could not extract structured data. Please try a clearer image."
            }
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error in Gemini Vision analysis: {error_msg}")
        
        return {
            "raw_text": f"Error analyzing report: {error_msg}",
            "structured_values": [],
            "report_type": "Error",
            "test_date": "Unknown",
            "error": error_msg
        }