# Security & Safety

## Repository Secret Hygiene

- **`.gitignore` Rules:** Ignores `.env`, `.env.*`, `backend/.env`, `frontend/.env`, `.dev.vars`, `*.pem`, and `*.key`, while keeping `!.env.example`, `!backend/.env.example`, and `!frontend/.env.example`.
- **Sanitized Templates:** `backend/.env.example` contains only safe placeholder strings (`your_gemini_api_key_here`, `your_cloudflare_account_id_here`, etc.) and never real credentials.
- **Production Secrets:** All live API keys are stored exclusively in encrypted environment variables on Render (backend) and Vercel (frontend).

## Runtime Input & AI Guardrails

- **Zod Request Validation:** All Fastify endpoints validate request bodies with `zod` (`backend/src/routes/run.routes.ts`, `backend/src/learn/learn.routes.ts`) and environment variables in `backend/src/config/env.ts`.
- **Server-Side-Only Keys:** `@google/genai` and all OpenAI-compatible provider `fetch` calls run strictly on the backend; `[AI Rotator]` logs never print raw API keys or Account IDs.
- **Prompt Injection Defense:** Learner inputs are framed as untrusted data. Attempts to override instructions or reveal system prompts are classified as `prompt_injection` and redirected without incrementing `hintCount`.
- **Non-Punitive Off-Topic Scope Warning:** In Practice Chat, `isLikelyOffTopic` (`backend/src/domain/off-topic-guard.ts`) and post-checks return the explicit Binary Search scope warning (`"Warning: This AI tutor is built strictly for Binary Search..."`) without deducting hints.
