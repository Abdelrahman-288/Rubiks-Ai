# Rubik's AI

An AI-powered real-time Rubik's Cube solver and interactive learning platform.

Hold a physical 3×3 cube up to a camera, get its state reconstructed via
computer vision + a small trained classifier, solve it with a deterministic
solver (Kociemba two-phase), and get guided through the physical solve with
a synchronized 3D model, camera-verified move tracking, and an LLM tutor
(Groq) that explains — never decides — moves.

## Design principle

Three separate concerns, never blurred:

- **CV/ML** answers "what am I seeing?" (sticker regions, sticker color).
- **Cube Engine/Solver** answers "what is mathematically happening?" —
  fully deterministic, e.g. Kociemba two-phase.
- **Groq LLM** answers "how do I explain this to a human?" — receives
  structured JSON context, never has authority over correctness.

## Status

🚧 **Stage 1 — Project Foundation.** Repo scaffold only: frontend dev
server + backend health check. See `docs/` and the full roadmap for what
comes next (cube engine is Stage 2).

## Quickstart

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Visit `http://localhost:5173` — you should see the frontend and a green
"Backend: online" indicator once both are running.

## Project structure

```
rubiks-ai/
  frontend/     React + TypeScript + Vite + Tailwind
    src/cube/ vision/ ml/ solver/ api/ store/ components/ pages/
  backend/      Python + FastAPI (Groq mediation, auth, persistence only)
  ml/           Dataset collection, training, evaluation, export pipeline
  data/         raw/ processed/ splits/ metadata/
  models/       color_classifier/ cube_detector/ move_detector/
  tests/        cube/ solver/ vision/ ml/ backend/
  docs/         architecture/ api/ ml/ dataset/ deployment/ user-guide/
```

## Roadmap

Full 15-stage development roadmap lives in `docs/`. Do not build ahead of
the current stage — each stage is gated on the previous one being tested,
documented, and committed. See "What should NOT be built yet" before
touching camera/CV/ML/Groq/DB work.

## License

TBD.
