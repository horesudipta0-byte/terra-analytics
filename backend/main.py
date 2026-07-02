import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database.init_db import init_database

# Import routers
from backend.api import projects, upload, process, features, statistics

# Configure basic logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("backend")

app = FastAPI(
    title="Terra Analytics API",
    description="AI-Powered Geospatial Feature Extraction & 3D Visualization Platform Backend",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database tables on application startup
@app.on_event("startup")
def startup_event():
    logger.info("Initializing database...")
    init_database()

# Register API routes
app.include_router(projects.router)
app.include_router(upload.router)
app.include_router(process.router)
app.include_router(features.router)
app.include_router(statistics.router)

@app.get("/api/health")
async def health_check():
    """Health check endpoint to verify backend status."""
    logger.info("Health check endpoint hit")
    return {
        "status": "healthy",
        "api": "Terra Analytics API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
