"""FastAPI application entry point."""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.db import init_db
from backend.app.routes.orders import router as orders_router
from backend.app.routes.products import router as products_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

# ---------------------------------------------------------------------------
# CORS — allow the Vite dev server
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5180",
        "http://127.0.0.1:5180",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Static files — seed images
# ---------------------------------------------------------------------------
IMAGES_DIR = Path(__file__).resolve().parents[2] / "seed" / "images"
app.mount("/images", StaticFiles(directory=str(IMAGES_DIR)), name="images")

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(products_router, prefix="/api")
app.include_router(orders_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok"}
