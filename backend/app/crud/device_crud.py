from sqlalchemy.orm import Session
from datetime import datetime
from app.models.device import Device


def get_devices(db: Session):
    return db.query(Device).all()


def get_device(db: Session, device_id: str):
    return db.query(Device).filter(Device.id == device_id).first()


def update_heartbeat(db: Session, data):
    device = db.query(Device).filter(Device.id == data.device_id).first()

    if not device:
        device = Device(
            id=data.device_id,
            name=data.device_id,
            ip="unknown",
            location="unknown"
        )
        db.add(device)

    device.status = "online"
    device.last_heartbeat = datetime.utcnow()
    device.cpu_usage = data.cpu
    device.memory_usage = data.memory
    device.disk_usage = data.disk
    device.network_in = data.network_in
    device.network_out = data.network_out

    db.commit()
    db.refresh(device)

    return device