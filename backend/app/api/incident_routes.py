from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.crud.incident_crud import create_incident, get_incidents
from app.schemas.incident_schema import IncidentCreate

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("/")
def list_incidents(db: Session = Depends(get_db)):
    return get_incidents(db)


@router.post("/")
def create_new_incident(data: IncidentCreate, db: Session = Depends(get_db)):
    return create_incident(db, data)