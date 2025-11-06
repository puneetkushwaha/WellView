from pydantic import BaseModel, Field
from typing import List, Union, Optional

class ReportUploadResponse(BaseModel):
    id: str
    status: str
    message: str

class TestValue(BaseModel):
    name: str
    value: Union[float, int, str]  # ✅ Allow string, int, or float
    unit: str
    range: Optional[str] = "Unknown"  # ✅ Make it optional with default
    flag: str = "normal"  # Default to normal

class ReportAnalysis(BaseModel):
    id: str
    type: str
    date: str
    summary: str
    values: List[TestValue]
    recommendations: List[str]
    severity_flags: List[str]