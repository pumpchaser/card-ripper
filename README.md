# Card Ripper — Trading Card Pack Opening Simulator

A data-driven trading card pack opening simulator with a React frontend and FastAPI backend.

## Architecture

```
card-ripper/
├── frontend/          # React + TypeScript + Vite + Tailwind + Framer Motion
├── backend/
│   ├── api/           # REST route handlers
│   ├── models/        # SQLAlchemy ORM models
│   ├── schemas/       # Pydantic request/response types
│   ├── services/      # Business logic (RNG, pack generation, collection)
│   ├── database/      # DB session management
│   └── config/
│       ├── cards/     # Card set data (JSON)
│       └── packs/     # Pack slot configurations (JSON)
└── docker-compose.yml # PostgreSQL
```

### Key Design Decisions

- **Data-driven**: Card sets and pack configurations live in JSON files. Adding a new set requires only new config files — no code changes.
- **Slot-based pack generation**: Packs are built from configurable slots (e.g., 5 Commons, 1 Rare Slot with odds table). The engine picks a rarity first, then a card from that rarity pool.
- **Seeded RNG**: Deterministic randomness via an isolated `SeededRNG` service, enabling reproducible pack opens for testing.
- **Server-authoritative**: The frontend never determines pull results. All generation happens in `POST /open-pack`.
- **Separation of concerns**: API routes are thin; business logic lives in services; models are pure data.

## Quick Start

### 1. Database

**Option A — SQLite (default, no Docker required)**

The backend defaults to SQLite for local development. No setup needed.

**Option B — PostgreSQL (production)**

```bash
docker compose up -d
```

Then set in `backend/.env`:
```
DATABASE_URL=postgresql://cardripper:cardripper@localhost:5432/cardripper
```

### 2. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

On startup, the API auto-imports card sets and pack configs from `config/cards/` and `config/packs/`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/sets` | List booster sets with stats |
| GET | `/cards` | List cards (optional `set_id`, `rarity` filters) |
| GET | `/collection` | User collection with owned cards |
| GET | `/collection/stats` | Dashboard stats |
| POST | `/open-pack` | Open a pack (server generates cards) |
| POST | `/buy-pack` | Purchase packs with currency |
| GET | `/history` | Pack opening history |
| POST | `/collection/favorite` | Toggle card favorite |

## Adding a New Card Set

1. Create `backend/config/cards/my-set.json` with card data
2. Create `backend/config/packs/my-set.json` with slot configuration
3. Restart the backend — sets are imported automatically

No application code changes required.

## Pack Configuration Example

```json
{
  "packName": "My Set Booster",
  "slots": [
    { "rarity": "Common", "count": 5 },
    { "rarity": "Uncommon", "count": 3 },
    {
      "rarity": "Rare Slot",
      "count": 1,
      "table": {
        "Rare": 80,
        "Holo": 13,
        "Ultra Rare": 5,
        "Secret Rare": 1.5,
        "God Rare": 0.5
      }
    }
  ]
}
```

## Testing

```bash
cd backend
source .venv/bin/activate
pytest tests/ -v    # 13 tests — RNG, pack engine, API
```

## Future Expansion

The architecture supports adding booster boxes, trading, crafting, daily rewards, achievements, multiple currencies, marketplace, friends, pack battles, and seasonal events without restructuring the codebase.
