from sqlalchemy import Column, String, Integer, Float, DateTime
from datetime import datetime
from app.core.database import Base

class Device(Base):
    __tablename__ = "devices"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    ip = Column(String)
    location = Column(String)

    status = Column(String, default="offline")
    last_heartbeat = Column(DateTime, default=datetime.utcnow)

    cpu_usage = Column(Float, default=0)
    memory_usage = Column(Float, default=0)
    disk_usage = Column(Float, default=0)

    network_in = Column(Float, default=0)
    network_out = Column(Float, default=0)