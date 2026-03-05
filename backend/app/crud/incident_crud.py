from sqlalchemy.orm import Session
from app.models.incident import Incident


def create_incident(db: Session, data):
    incident = Incident(
        alert_id=data.alert_id,
        severity=data.severity,
        notes=data.notes
    )

    db.add(incident)
    db.commit()
    db.refresh(incident)

    return incident


def get_incidents(db: Session):
    return db.query(Incident).all()