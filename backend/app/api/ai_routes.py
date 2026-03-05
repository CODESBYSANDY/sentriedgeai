from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.alert import Alert
from app.services.ai_advisor import generate_solution

router = APIRouter()

@router.get("/{alert_id}")
def ai_analysis(alert_id: int, db: Session = Depends(get_db)):

    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        return {"analysis": "Alert not found"}

    ai = generate_solution(alert.alert_type)

    return {
        "analysis": ai["ai_response"]
    }