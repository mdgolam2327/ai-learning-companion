# AI Learning Companion — Teach, Don't Tell: Socratic Binary Search Tutor

A Socratic Binary Search learning companion built for the PromptWars competition. Rather than immediately giving away answers, the tutor guides learners through tracing Binary Search on `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (0-based indexing) for target `31` using a deterministic backend state machine and structured Gemini evaluation.

## Core Pedagogical Features

- **Strict 3-Turn Limit**: Every submission (including blank, off-topic, and prompt-injection inputs) consumes 1 turn. No Turn 4 is ever allowed.
- **Progressive 2-Hint Scaffolding**: Up to 2 progressive hints (`hint_1`, `hint_2`) tailored to the learner's missing or wrong reasoning.
- **Neutral Clarification Cap**: Up to 1 clue-free neutral clarification in Turn 1. If used, the run's maximum hints is capped at 1 (`hint_2` is never given).
- **Off-Topic & Empty Redirect Without Hint Penalty**: Blank, off-topic, or prompt-injection messages consume 1 turn, return a brief redirect, and never increment `hintCount`.
- **Instant Show Solution**: Clicking **Show Solution** or typing a plain request like `"Show me the answer"` consumes the current turn, reveals the worked reference solution, ends the run, and assigns `"Getting Started"`.
- **Understanding Summary with Next Step**: Assigns `"Demonstrated Understanding"`, `"Developing"`, or `"Getting Started"` with an evidence-based reason and one personalized next-step recommendation.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **Backend**: Node.js, TypeScript (strict), Fastify, `@fastify/cors`, Zod, `@google/genai` (default `gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`), Vitest

## Local Setup

1. **Configure `.env` in the repository root**:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   GEMINI_MODEL="gemini-3.5-flash-lite" 
   ```
   *(Optional backend defaults in `backend/src/config/env.ts`: `PORT=4000`, `FRONTEND_ORIGIN=http://localhost:5173`, `SESSION_TTL_MS=1800000`.)*

2. **Install dependencies & run the backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Backend listens on `http://0.0.0.0:4000`.

3. **Install dependencies & run the frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:5173` (uses `VITE_API_BASE_URL`, defaulting to `http://localhost:4000`).

## Deployment Overview

- **Backend (Render)**: Deploy `backend/` as a Node web service (`npm run build && npm start`), setting `GEMINI_API_KEY`, `GEMINI_MODEL`, `FRONTEND_ORIGIN`, and `PORT`.
- **Frontend (Vercel)**: Deploy `frontend/` as a Vite static site (`npm run build`, output `dist/`), setting `VITE_API_BASE_URL` to the Render backend URL.
