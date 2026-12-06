# Architecture

## High-Level System Flow

```
+-------------------+       HTTP/JSON        +-----------------------+
|   React UI        | ---------------------> |  Fastify REST API     |
| (frontend/src)    | <--------------------- |  (backend/src/routes) |
+-------------------+                        +-----------+-----------+
                                                         |
                                                         v
                                             +-----------------------+
                                             |  RunService &         |
                                             |  SessionStore (Map)   |
                                             +-----------+-----------+
                                                         |
                         +-------------------------------+-------------------------------+
                         |                                                               |
                         v                                                               v
         +-------------------------------+                               +-------------------------------+
         |  GeminiTutorProvider          |                               |  Deterministic State Machine  |
         |  (@google/genai + Zod)        | ----------------------------> |  (applyTurnTransition +       |
         |  + buildDeterministicFallback |   EvaluatedTurnResult         |   computeUnderstandingSummary)|
         +-------------------------------+                               +-------------------------------+
```

## Directory & File Structure

### `backend/src/`
- `index.ts` — Loads root `../.env` via `process.loadEnvFile`, validates env, and starts Fastify on `0.0.0.0:PORT`.
- `server.ts` — Configures `@fastify/cors` (restricted to `FRONTEND_ORIGIN`), global error handler (`HttpError`, `DomainRuleError`), and routes.
- `config/env.ts` — Zod schema for `PORT`, `FRONTEND_ORIGIN`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SESSION_TTL_MS`.
- `domain/concept-card.ts` — Hardcoded `BINARY_SEARCH_CONCEPT_CARD` (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`, canonical trace, reference solution).
- `domain/run-state.ts` — TypeScript types for `RunState`, `MessageKind`, `UnderstandingLabel`, `Summary`, `AIEvaluationResult`.
- `domain/state-machine.ts` — Pure `createInitialRunState` and `applyTurnTransition` enforcing all turn, hint, clarification, redirect, and solution rules.
- `domain/assessment.ts` — `computeUnderstandingSummary` computing `"Demonstrated Understanding"`, `"Developing"`, or `"Getting Started"`.
- `ai/response.schema.ts` — Zod `AIEvaluationSchema`.
- `ai/tutor.prompt.ts` — `buildTutorSystemPrompt` grounded in `BINARY_SEARCH_CONCEPT_CARD`.
- `ai/provider.ts` — `TutorAIProvider` interface, `mapSchemaToEvaluation`, and `buildDeterministicFallback`.
- `ai/gemini.provider.ts` — `GeminiTutorProvider` using `@google/genai` structured JSON output.
- `services/session-store.ts` — In-memory `Map<string, RunState>` with `SESSION_TTL_MS` expiration.
- `services/run.service.ts` — Orchestrates `createRun`, `getRun`, `submitTurn`, and `triggerShowSolution`.
- `routes/health.routes.ts` & `routes/run.routes.ts` — REST endpoints.

### `frontend/src/`
- `types/tutor.ts` — API response and domain view types.
- `lib/api.ts` — Fetch client targeting `VITE_API_BASE_URL` (default `http://localhost:4000`).
- `features/tutor/useTutorRun.ts` — Session lifecycle hook (`initializing`, `ready`, `submitting`, `completed`, `expired`, `fallbackBanner`).
- `features/tutor/ConceptCard.tsx` — Problem sheet, neutral array cells `0..8`, checklist, and collapsible reference formula.
- `features/tutor/RunProgress.tsx` — Plain-text `Turn X/3 · Hints X/2 · Clarification Available/Used` indicator.
- `features/tutor/Conversation.tsx` & `MessageBubble.tsx` — Notebook-style conversation thread.
- `features/tutor/AnswerComposer.tsx` — Textarea, `Show Solution`, and `Submit Answer`.
- `features/tutor/SolutionPanel.tsx` — Interactive step-by-step trace table and array highlighter.
- `features/tutor/UnderstandingSummary.tsx` — Final label, reason, next step, and `Start New Run`.

## Deterministic State Machine Rules

- `turnCount`: Incremented by `1` on every submission (`maxTurns = 3`). Turn 4 throws `DomainRuleError` (HTTP `409`).
- `clarificationUsed`: Allowed only in Turn 1 when `suggestedAction === "clarification"` and `containsClue === false`. When `true`, `maxHints` becomes `1`.
- `hintCount`: Incremented only on `partial`/`incorrect` `answer_attempt` before Turn 3 (`hint_1`, then `hint_2` if `clarificationUsed === false`).
- `status`: Transitions from `"active"` to `"completed"` on correct answer, Show Solution, or Turn 3 completion.
- Terminal `Summary` labels:
  - `"Demonstrated Understanding"`: `solvedWithoutHints === true`
  - `"Developing"`: `solvedAfterHints === true`
  - `"Getting Started"`: `solutionRevealed === true` (Show Solution or Turn 3 failure)

## AI Evaluation & Multi-Provider Failover Resilience

`ProviderRotator` (`backend/src/ai/provider-rotator.ts`) maintains an ordered list of configured `(provider, keyIndex)` slots:
1. **Gemini** (`@google/genai`, `GEMINI_API_KEYS` or `GEMINI_API_KEY`)
2. **Cloudflare Workers AI** (`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`, `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_KEYS`, default `@cf/openai/gpt-oss-120b`)
3. **NVIDIA NIM** (`https://integrate.api.nvidia.com/v1/chat/completions`, `NVIDIA_NIM_API_KEYS`)
4. **OpenRouter** (`https://openrouter.ai/api/v1/chat/completions`, `OPENROUTER_API_KEYS`)
5. **Dedicated GPT-OSS-120B** (`GPT_OSS_BASE_URL` + `GPT_OSS_API_KEYS`)

`GeminiTutorProvider.evaluateTurn` tries each available slot in order with a `12s` timeout (`AbortSignal.timeout(12000)`), strips markdown code fences if present, and validates against `AIEvaluationSchema.safeParse()`. On `429` rate limits, the slot is placed in a `60s` (or `Retry-After`) cooldown so subsequent requests skip it immediately. Only if every active slot fails or is in cooldown does `buildDeterministicFallback` run (`fallbackUsed: true`).
