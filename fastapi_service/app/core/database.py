import motor.motor_asyncio
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)
client: motor.motor_asyncio.AsyncIOMotorClient = None
db = None

async def connect_mongodb():
    global client, db
    try:
        client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URI)
        db = client[settings.MONGODB_DB]
        await client.admin.command("ping")
        logger.info("MongoDB connected successfully")
    except Exception as e:
        logger.warning(f"MongoDB connection failed: {e} — using fallback")

async def disconnect_mongodb():
    global client
    if client:
        client.close()
        logger.info("MongoDB disconnected")

def get_db():
    return db
