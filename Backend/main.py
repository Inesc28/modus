from contextlib import asynccontextmanager
import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import create_db_and_tables
from routers import auth, schedule, subjects, tasks
from ai_service import router as ai_router

raw_origins = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173,http://127.0.0.1:5173",
)
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in raw_origins.split(",")
    if origin.strip()
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(title="Modus API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):517\d",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    message = "Revisa los campos marcados."
    for error in exc.errors():
        raw_message = str(error.get("msg", ""))
        if raw_message.startswith("Value error, "):
            message = raw_message.removeprefix("Value error, ")
            break
    else:
        if any(error.get("type") == "missing" for error in exc.errors()):
            message = "Completa todos los campos obligatorios."

    return JSONResponse(status_code=422, content={"detail": message})


app.include_router(auth.router)
app.include_router(subjects.router)
app.include_router(tasks.router)
app.include_router(schedule.router)
app.include_router(ai_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}