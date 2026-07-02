import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Fallback database URL to local SQLite file
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///backend/database/local.db"
)

# Connect to database (SQLite requires check_same_thread configuration)
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL, 
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine
)

Base = declarative_base()

def get_db():
    """Dependency injection to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
