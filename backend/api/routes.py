#Imports
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from backend.scheduling.queries import (
    delete_appointment,
    fetch_appointments,
    update_appointment_status,
)
from backend.db.psql_connection import get_db
from backend.utils.helper import to_display_datetime

router = APIRouter()


"""
    API routes
"""

# Get all appointments
@router.get("/appointments")
async def get_appointments(db: AsyncSession = Depends(get_db)):
    rows = await fetch_appointments(db)

    return [
        {
            "appointment_id": row["appointment_id"],
            "user_id": row["user_id"],
            "user_name": row["user_name"],
            "user_phone": row["user_phone"],
            "service_id": row["service_id"],
            "service_name": row["service_name"],
            "stylist_id": row["stylist_id"],
            "stylist_name": row["stylist_name"],
            "start_time": to_display_datetime(row["start_time"]),
            "status": row["status"],
        }
        for row in rows
    ]

# Update the status of an appointment
@router.patch("/appointments/{appointment_id}/status")
async def patch_appointment_status(
    appointment_id: str,
    status: str = Body(..., embed=True),
    db: AsyncSession = Depends(get_db),
):
    db_status = "no-show" if status == "no show" else status
    updated = await update_appointment_status(db, appointment_id, db_status)
    if not updated:
        raise HTTPException(status_code=404, detail="Appointment not found")

    return {"appointment_id": appointment_id, "status": status}


# Delete an appointment    
@router.delete("/appointments/{appointment_id}")
async def remove_appointment(
    appointment_id: str,
    db: AsyncSession = Depends(get_db),
):
    deleted = await delete_appointment(db, appointment_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Appointment not found")

    return {"appointment_id": appointment_id, "deleted": True}
