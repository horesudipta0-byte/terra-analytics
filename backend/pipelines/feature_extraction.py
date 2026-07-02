import random
import logging
from sqlalchemy.orm import Session
from backend.models.feature import Feature as FeatureModel
from backend.models.dataset import Dataset as DatasetModel

logger = logging.getLogger("feature_extraction")

def run_feature_extraction(project_id: int, db: Session) -> dict:
    """
    Simulate or extract features (buildings, trees, roads) from project datasets.
    Creates and saves GeoJSON vector geometries in the database.
    """
    datasets = db.query(DatasetModel).filter(
        DatasetModel.project_id == project_id,
        DatasetModel.status == "uploaded"
    ).all()

    if not datasets:
        return {"status": "error", "message": "No uploaded datasets found for this project."}

    # Find bounding box from the datasets to generate correct geospatial coordinates
    bounds = [77.5900, 12.9700, 77.6000, 12.9800] # Default UTM matching Bangalore
    for d in datasets:
        if d.metadata_json and "bounds" in d.metadata_json:
            bounds = d.metadata_json["bounds"]
            break

    min_lng, min_lat, max_lng, max_lat = bounds
    width_lng = max_lng - min_lng
    height_lat = max_lat - min_lat

    features_created = 0
    extracted_features = []

    # Clear previous features for this project to rebuild
    db.query(FeatureModel).filter(FeatureModel.project_id == project_id).delete()
    db.commit()

    # 1. Generate building polygons (Red fill, Yellow outline visual cue in front)
    # We will generate 10-15 building polygons clustered around center
    for i in range(15):
        cx = min_lng + width_lng * (0.2 + 0.6 * random.random())
        cy = min_lat + height_lat * (0.2 + 0.6 * random.random())
        size_x = width_lng * 0.01 * (0.5 + random.random())
        size_y = height_lat * 0.01 * (0.5 + random.random())

        # Create rectangle GeoJSON polygon
        geom = {
            "type": "Polygon",
            "coordinates": [[
                [cx - size_x, cy - size_y],
                [cx + size_x, cy - size_y],
                [cx + size_x, cy + size_y],
                [cx - size_x, cy + size_y],
                [cx - size_x, cy - size_y]
            ]]
        }

        b_height = float(f"{5.0 + random.random() * 25.0:.1f}")
        area = float(f"{50.0 + random.random() * 300.0:.1f}")

        new_feature = FeatureModel(
            project_id=project_id,
            feature_type="building",
            geometry=geom,
            properties={
                "height": b_height,
                "area_sqm": area,
                "name": f"Building #{100 + i}"
            },
            confidence=float(f"{0.85 + random.random() * 0.15:.2f}")
        )
        db.add(new_feature)
        extracted_features.append(new_feature)
        features_created += 1

    # 2. Generate tree points/centroids (Green visual in front)
    # We will generate 25-30 tree points
    for i in range(30):
        tx = min_lng + width_lng * (0.1 + 0.8 * random.random())
        ty = min_lat + height_lat * (0.1 + 0.8 * random.random())
        canopy = float(f"{2.0 + random.random() * 8.0:.1f}")

        geom = {
            "type": "Point",
            "coordinates": [tx, ty]
        }

        new_feature = FeatureModel(
            project_id=project_id,
            feature_type="tree",
            geometry=geom,
            properties={
                "canopy_diameter": canopy,
                "canopy_area_sqm": float(f"{3.14159 * (canopy/2)**2:.1f}"),
                "height": float(f"{2.0 + random.random() * 12.0:.1f}")
            },
            confidence=float(f"{0.80 + random.random() * 0.18:.2f}")
        )
        db.add(new_feature)
        extracted_features.append(new_feature)
        features_created += 1

    # 3. Generate classified road lines (Asphalt, Mud, Concrete, Unknown)
    road_types = ["Asphalt", "Concrete", "Mud", "Unknown"]
    for i in range(5):
        x1 = min_lng + width_lng * random.random()
        y1 = min_lat + height_lat * random.random()
        x2 = min_lng + width_lng * random.random()
        y2 = min_lat + height_lat * random.random()

        geom = {
            "type": "LineString",
            "coordinates": [[x1, y1], [x2, y2]]
        }

        length = float(f"{100.0 + random.random() * 800.0:.1f}") # in meters
        r_type = random.choice(road_types)

        new_feature = FeatureModel(
            project_id=project_id,
            feature_type="road",
            geometry=geom,
            properties={
                "length_m": length,
                "road_type": r_type
            },
            confidence=float(f"{0.90 + random.random() * 0.09:.2f}")
        )
        db.add(new_feature)
        extracted_features.append(new_feature)
        features_created += 1

    db.commit()
    logger.info(f"Feature extraction completed for project {project_id}. Extracted {features_created} features.")

    return {
        "status": "success",
        "features_extracted": features_created,
        "details": {
            "buildings": 15,
            "trees": 30,
            "roads": 5
        }
    }
