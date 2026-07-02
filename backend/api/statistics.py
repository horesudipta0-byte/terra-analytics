from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.models.feature import Feature as FeatureModel

router = APIRouter(prefix="/api/statistics", tags=["Statistics"])

@router.get("/{project_id}")
def get_project_statistics(project_id: int, db: Session = Depends(get_db)):
    features = db.query(FeatureModel).filter(FeatureModel.project_id == project_id).all()
    
    # Calculate statistics based on features present in DB
    buildings = [f for f in features if f.feature_type == "building"]
    roads = [f for f in features if f.feature_type == "road"]
    trees = [f for f in features if f.feature_type == "tree"]
    
    # Buildings calculations
    building_count = len(buildings)
    avg_building_height = 0.0
    max_building_height = 0.0
    total_building_area = 0.0
    
    if building_count > 0:
        heights = [b.properties.get("height", 0.0) for b in buildings]
        areas = [b.properties.get("area_sqm", 0.0) for b in buildings]
        avg_building_height = sum(heights) / building_count
        max_building_height = max(heights)
        total_building_area = sum(areas)
        
    # Roads calculations
    road_count = len(roads)
    total_road_length = 0.0
    road_types = {}
    
    for r in roads:
        length = r.properties.get("length_m", 0.0)
        total_road_length += length
        rtype = r.properties.get("road_type", "Unknown")
        road_types[rtype] = road_types.get(rtype, 0.0) + length
        
    # Trees calculations
    tree_count = len(trees)
    avg_tree_height = 0.0
    total_canopy_area = 0.0
    
    if tree_count > 0:
        heights = [t.properties.get("height", 0.0) for t in trees]
        canopies = [t.properties.get("canopy_area_sqm", 0.0) for t in trees]
        avg_tree_height = sum(heights) / tree_count
        total_canopy_area = sum(canopies)
        
    return {
        "project_id": project_id,
        "summary": {
            "building_count": building_count,
            "avg_building_height_m": round(avg_building_height, 2),
            "max_building_height_m": round(max_building_height, 2),
            "total_building_area_sqm": round(total_building_area, 2),
            
            "road_count": road_count,
            "total_road_length_m": round(total_road_length, 2),
            "road_types_meters": {k: round(v, 2) for k, v in road_types.items()},
            
            "tree_count": tree_count,
            "avg_tree_height_m": round(avg_tree_height, 2),
            "total_canopy_area_sqm": round(total_canopy_area, 2)
        }
    }
