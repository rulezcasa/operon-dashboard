#Imports
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from backend.config.logger import logging


'''
    Appointment Scheduling Queries
'''

logger = logging.getLogger(__name__)

# Qeury function to fetch all appointments
async def fetch_appointments(db: AsyncSession):
    query = text(
        """
        SELECT
            a.appointment_id,
            a.user_id,
            COALESCE(u.name, '') AS user_name,
            COALESCE(u.phone, '') AS user_phone,
            a.service_id,
            COALESCE(sm.service_name, '') AS service_name,
            a.stylist_id,
            COALESCE(sd.name, '') AS stylist_name,
            a.start_time,
            COALESCE(a.status::text, '') AS status
        FROM profile_saloons.appointment_data a
        LEFT JOIN profile_saloons.customer_data u
            ON u.user_id = a.user_id
        LEFT JOIN profile_saloons.service_menu sm
            ON sm.service_id = a.service_id
        LEFT JOIN profile_saloons.stylist_data sd
            ON sd.stylist_id = a.stylist_id
        ORDER BY a.start_time DESC
        """
    )

    try:
        result = await db.execute(query)
    except Exception as e:
        logger.error(f"Error fetching appointments: {e}")
    
    return result.mappings().all()


# Query function to update the status of an appointment
async def update_appointment_status(
    db: AsyncSession, appointment_id: str, status: str
) -> bool:
    query = text(
        """
        UPDATE profile_saloons.appointment_data
        SET status = :status
        WHERE appointment_id = :appointment_id
        """
    )
    try:
        result = await db.execute(
            query,
            {
                "appointment_id": appointment_id,
                "status": status,
            },
        )
    except Exception as e:
        logger.error(f"Error updating appointment status: {e}")
        return False
    await db.commit()
    return result.rowcount > 0


# Query function to delete an appointment
async def delete_appointment(db: AsyncSession, appointment_id: str) -> bool:
    query = text(
        """
        DELETE FROM profile_saloons.appointment_data
        WHERE appointment_id = :appointment_id
        """
    )
    try:
        result = await db.execute(query, {"appointment_id": appointment_id})
    except Exception as e:
        logger.error(f"Error deleting appointment: {e}")
        return False
    await db.commit()
    return result.rowcount > 0
