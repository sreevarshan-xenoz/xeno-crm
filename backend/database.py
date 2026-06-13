from sqlmodel import SQLModel, create_engine, Session
import os
from dotenv import load_dotenv

load_dotenv()

# Default to SQLite for easy local development; set DATABASE_URL for PostgreSQL in production
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///xeno_crm.db")

# SQLite needs connect_args for thread safety with FastAPI
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, echo=True, connect_args=connect_args)

def init_db():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
