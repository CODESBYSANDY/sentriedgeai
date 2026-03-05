from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.alert import Alert
from app.services.risk_engine import calculate_org_risk

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/risk-score")
def get_risk_score(db: Session = Depends(get_db)):

    alerts = db.query(Alert).all()

    return calculate_org_risk(alerts)