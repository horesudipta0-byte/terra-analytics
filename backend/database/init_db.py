from backend.database.session import engine, Base
# Import models to ensure they are registered with Base metadata
from backend.models.project import Project
from backend.models.dataset import Dataset
from backend.models.feature import Feature

def init_database():
    """Create all tables in the database if they do not exist."""
    Base.metadata.create_all(bind=engine)
    print("Database tables initialized successfully.")
