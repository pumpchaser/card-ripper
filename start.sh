#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Starting PostgreSQL (optional — skip if using SQLite)..."
if command -v docker &>/dev/null; then
  docker compose -f "$ROOT/docker-compose.yml" up -d
else
  echo "Docker not found — using SQLite (default)"
fi

echo "Setting up backend..."
cd "$ROOT/backend"
if [ ! -d .venv ]; then
  python3 -m venv .venv
fi
source .venv/bin/activate
pip install -q -r requirements.txt
if [ ! -f .env ]; then
  cp .env.example .env
fi

echo "Starting API server on :8000..."
uvicorn main:app --reload --port 8000 &
API_PID=$!

echo "Setting up frontend..."
cd "$ROOT/frontend"
if command -v npm &>/dev/null; then
  npm install
  echo "Starting frontend on :5173..."
  npm run dev &
  FE_PID=$!
  echo ""
  echo "Card Ripper is running!"
  echo "  Frontend: http://localhost:5173"
  echo "  API:      http://localhost:8000"
  echo "  API Docs: http://localhost:8000/docs"
  trap "kill $API_PID $FE_PID 2>/dev/null" EXIT
  wait
else
  echo ""
  echo "API running at http://localhost:8000"
  echo "Node.js not found — install Node to run the frontend."
  trap "kill $API_PID 2>/dev/null" EXIT
  wait
fi
