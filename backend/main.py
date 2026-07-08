from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import router
from config.settings import get_settings
from database.session import Base, SessionLocal, engine
from models.entities import Card, CardSet, Collection, Inventory, OpeningHistory, OwnedCard, PackConfiguration, User
from services.data_loader import ensure_default_user, import_all_sets

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        import_all_sets(db)
        ensure_default_user(db)

        user = db.query(User).filter(User.id == settings.default_user_id).first()
        if user and user.currency == 0:
            user.currency = settings.default_currency
            db.commit()

        starter_sets = db.query(CardSet).filter(CardSet.is_active.is_(True)).all()
        for card_set in starter_sets:
            inventory = (
                db.query(Inventory)
                .filter(Inventory.user_id == settings.default_user_id, Inventory.set_id == card_set.id)
                .first()
            )
            if inventory is None:
                db.add(
                    Inventory(
                        user_id=settings.default_user_id,
                        set_id=card_set.id,
                        pack_count=3,
                    )
                )
        db.commit()
    finally:
        db.close()
    yield


app = FastAPI(title="Card Ripper API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
