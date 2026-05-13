from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from backend.conversations.queries import (
    chat_exists,
    fetch_all_chats,
    fetch_messages_for_chat,
)
from backend.db.psql_connection import get_db

router = APIRouter(prefix="/chats", tags=["chats"])


@router.get("")
async def list_chats(db: AsyncSession = Depends(get_db)):
    """All chats for the sidebar (same ordering as `latest_timestamp`)."""
    rows = await fetch_all_chats(db)
    return {
        "chats": [
            {
                "chat_id": row["chat_id"],
                "phone": row["phone"],
                "latest_timestamp": row["latest_timestamp"].isoformat()
                if row["latest_timestamp"]
                else None,
                "last_message_preview": row["last_message_preview"],
            }
            for row in rows
        ]
    }


@router.get("/{chat_id}/messages")
async def get_chat_messages(chat_id: str, db: AsyncSession = Depends(get_db)):
    """Messages for the selected chat."""
    if not await chat_exists(db, chat_id):
        raise HTTPException(status_code=404, detail="Chat not found")

    rows = await fetch_messages_for_chat(db, chat_id)
    return {
        "chat_id": chat_id,
        "messages": [
            {
                "id": row["id"],
                "type": row["type"],
                "message": row["message"],
                "timestamp": row["message_timestamp"].isoformat()
                if row["message_timestamp"]
                else None,
            }
            for row in rows
        ],
    }
