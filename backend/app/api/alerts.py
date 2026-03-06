from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

alerts = []

class Alert(BaseModel):
    type: str
    risk: str
    device: str
    location: str
    ip: str

@router.post("/alerts")
def receive_alert(alert: Alert):

    new_alert = {
        "id": len(alerts) + 1,
        "type": alert.type,
        "risk": alert.risk,
        "device": alert.device,
        "location": alert.location,
        "ip": alert.ip,
        "timestamp": datetime.now()
    }

    alerts.append(new_alert)

    return {"status": "alert received"}

@router.get("/alerts")
def get_alerts():
    return alerts