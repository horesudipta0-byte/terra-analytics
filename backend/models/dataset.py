import datetime
from sqlalchemy import Column, Integer, String, ForeignKey, Float, JSON, DateTime
from sqlalchemy.orm import relationship
from backend.database.session import Base

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # dsm, dtm, ortho, point_cloud
    file_size = Column(Float, nullable=False)    # in MB
    status = Column(String, default="uploaded")  # uploaded, validating, validated, error, processing, processed
    crs = Column(String, nullable=True)          # Coordinate reference system (e.g. EPSG:4326)
    metadata_json = Column(JSON, nullable=True)  # width, height, resolution, bounds, point_count etc.
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="datasets")
