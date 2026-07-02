import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Float
from sqlalchemy.orm import relationship
from backend.database.session import Base

class Feature(Base):
    __tablename__ = "features"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    feature_type = Column(String, nullable=False)  # building, tree, road
    geometry = Column(JSON, nullable=False)        # GeoJSON geometry dictionary
    properties = Column(JSON, nullable=True)       # attributes: height, canopy_area, road_type, etc.
    confidence = Column(Float, default=1.0)        # AI prediction confidence
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="features")
