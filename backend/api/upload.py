import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from pydantic import BaseModel
from backend.database.session import get_db
from backend.models.project import Project as ProjectModel
from backend.models.dataset import Dataset as DatasetModel

router = APIRouter(prefix="/api/upload", tags=["Upload"])

# Ensure root uploads directory exists (ignored by git)
UPLOADS_DIR = os.path.abspath("uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

class UploadInitRequest(BaseModel):
    project_id: int
    file_name: str
    file_type: str  # dsm, dtm, ortho, point_cloud
    file_size: float  # in MB

@router.post("/init")
def init_upload(req: UploadInitRequest, db: Session = Depends(get_db)):
    # Verify project exists
    project = db.query(ProjectModel).filter(ProjectModel.id == req.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Generate unique upload identifier
    upload_id = str(uuid.uuid4())
    temp_path = os.path.join(UPLOADS_DIR, f"{upload_id}_{req.file_name}")

    # Register in DB with 'uploading' status
    db_dataset = DatasetModel(
        project_id=req.project_id,
        file_name=req.file_name,
        file_path=temp_path,
        file_type=req.file_type,
        file_size=req.file_size,
        status="uploading"
    )
    db.add(db_dataset)
    db.commit()
    db.refresh(db_dataset)

    return {
        "upload_id": upload_id,
        "dataset_id": db_dataset.id,
        "file_path": temp_path
    }

@router.post("/chunk")
async def upload_chunk(
    dataset_id: int = Form(...),
    chunk_index: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    dataset = db.query(DatasetModel).filter(DatasetModel.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    # Stream write chunk to file (appends to disk, never in RAM)
    try:
        with open(dataset.file_path, "ab" if chunk_index > 0 else "wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to write chunk to disk: {str(e)}")

    return {"status": "success", "chunk_index": chunk_index}

@router.post("/finalize")
def finalize_upload(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(DatasetModel).filter(DatasetModel.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    # Verify file exists on disk and is non-empty
    if not os.path.exists(dataset.file_path) or os.path.getsize(dataset.file_path) == 0:
        dataset.status = "error"
        db.commit()
        raise HTTPException(status_code=400, detail="Uploaded file is missing or empty")

    dataset.status = "uploaded"
    db.commit()

    return {
        "status": "success",
        "dataset_id": dataset.id,
        "file_size_bytes": os.path.getsize(dataset.file_path)
    }
