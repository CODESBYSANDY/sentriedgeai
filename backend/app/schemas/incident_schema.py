from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class IncidentCreate(BaseModel):
    alert_id: int
    severity: str
    notes: str


class IncidentResponse(BaseModel):
    id: int
    alert_id: int
    severity: str
    status: str
    assigned_to: str
    created_at: datetime
    
    resolved_at: Optional[datetime]
    notes: str

    class Config:
        orm_mode = True