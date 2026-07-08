from fastapi import FastAPI

from api.auth_routes import router as auth_router
from api.routes import router


def create_app() -> FastAPI:
    app = FastAPI(title="Card Ripper API", version="2.0.0")
    app.include_router(auth_router)
    app.include_router(router)
    return app
