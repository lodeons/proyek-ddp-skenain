import os
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.database import init_db
from backend.auth_service import router as auth_router
from backend.profile_service import router as profile_router
from backend.wardrobe_service import router as wardrobe_router
from backend.outfit_engine import router as outfit_router
from backend.saved_service import router as saved_router

APP_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(APP_DIR, "frontend")
UPLOAD_DIR = os.path.join(APP_DIR, "uploads")

os.makedirs(UPLOAD_DIR, exist_ok=True)

init_db()

app = FastAPI(
    title="skenain API",
    description="Personal styling, digital wardrobe, and outfit recommendation API.",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(wardrobe_router)
app.include_router(outfit_router)
app.include_router(saved_router)

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.get("/")
def serve_index():
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))
