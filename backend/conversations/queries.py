from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from backend.config.logger import logging

logger = logging.getLogger(__name__)


async def fetch_all_chats(db: AsyncSession):
    """Chats for sidebar, newest activity first."""
    query = text(
        """
        SELECT
            c.chat_id::text AS chat_id,
            c.phone,
            c.latest_timestamp,
            (
                SELECT m.message
                FROM profile_saloons.messages m
                WHERE m.chat_id = c.chat_id
                ORDER BY m.ctid DESC
                LIMIT 1
            ) AS last_message_preview
        FROM profile_saloons.chat c
        ORDER BY c.latest_timestamp DESC NULLS LAST
        """
    )
    try:
        result = await db.execute(query)
    except Exception:
        logger.exception("Error fetching chats")
        raise
    return result.mappings().all()


async def chat_exists(db: AsyncSession, chat_id: str) -> bool:
    query = text(
        """
        SELECT 1
        FROM profile_saloons.chat
        WHERE chat_id::text = :chat_id
        LIMIT 1
        """
    )
    result = await db.execute(query, {"chat_id": chat_id})
    return result.scalar() is not None


async def fetch_messages_for_chat(db: AsyncSession, chat_id: str):
    """Messages for one chat, oldest first (by `timestamp`, then `ctid`)."""
    query = text(
        """
        SELECT
            row_number() OVER (
                ORDER BY m."timestamp" ASC NULLS LAST, m.ctid
            )::text AS id,
            m.type::text AS type,
            m.message::text AS message,
            m."timestamp" AS message_timestamp
        FROM profile_saloons.messages m
        WHERE m.chat_id::text = :chat_id
        ORDER BY m."timestamp" ASC NULLS LAST, m.ctid
        """
    )
    try:
        result = await db.execute(query, {"chat_id": chat_id})
    except Exception:
        logger.exception("Error fetching messages | chat_id=%s", chat_id)
        raise
    return result.mappings().all()
