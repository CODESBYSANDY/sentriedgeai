from pydantic import BaseModel
from datetime import datetime

class DeviceBase(BaseModel):
    id: str
    name: str
    ip: str
    location: str

class DeviceHeartbeat(BaseModel):
    device_id: str
    cpu: float
    memory: float
    disk: float
    network_in: float
    network_out: float

class DeviceResponse(DeviceBase):
    status: str
    last_heartbeat: datetime
    cpu_usage: float
    memory_usage: float
    disk_usage: float
    network_in: float
    network_out: float

    class Config:
        orm_mode = True