from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base
from app.core.config import settings

from app.api.alert_routes import router as alert_router
from app.api.dashboard_routes import router as dashboard_router
from app.api.device_routes import router as device_router
from app.api.incident_routes import router as incident_router
from app.api.ai_routes import router as ai_router
from app.api import ai_chat_routes
from app.api.alerts import router as alert_router


# -----------------------------------
# Create database tables
# -----------------------------------
Base.metadata.create_all(bind=engine)


# -----------------------------------
# FastAPI App
# -----------------------------------
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION
)


# -----------------------------------
# CORS (Required for React frontend)
# -----------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # For prototype
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------
# Routers
# -----------------------------------
app.include_router(alert_router, prefix="/alerts", tags=["Alerts"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(device_router, prefix="/devices", tags=["Devices"])
app.include_router(incident_router, prefix="/incidents", tags=["Incidents"])
app.include_router(ai_router, prefix="/ai", tags=["AI"])

app.include_router(ai_chat_routes.router, prefix="/ai", tags=["AI Chat"])

app.include_router(alert_router)


# -----------------------------------
# Root Endpoint
# -----------------------------------
@app.get("/")
def root():
    return {
        "system": "SentriEdge AI",
        "status": "running",
        "version": settings.VERSION
    }