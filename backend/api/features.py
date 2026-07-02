from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.models.feature import Feature as FeatureModel

router = APIRouter(prefix="/api/features", tags=["Features"])

@router.get("/{project_id}")
def get_features(project_id: int, db: Session = Depends(get_db)):
    features = db.query(FeatureModel).filter(FeatureModel.project_id == project_id).all()
    return features

@router.get("/{project_id}/geojson")
def get_features_geojson(project_id: int, db: Session = Depends(get_db)):
    features = db.query(FeatureModel).filter(FeatureModel.project_id == project_id).all()
    
    geojson_features = []
    for f in features:
        # Build properties dict containing height, confidence, type, etc.
        properties = {
            "id": f.id,
            "feature_type": f.feature_type,
            "confidence": f.confidence,
            **(f.properties or {})
        }
        
        geojson_features.append({
            "type": "Feature",
            "geometry": f.geometry,
            "properties": properties
        })
        
    return {
        "type": "FeatureCollection",
        "features": geojson_features
    }
