# Architecture

## Dual-Chat State Isolation

Practice Chat and Learning AI Teacher are completely isolated on both backend and frontend:
- **Practice Chat (`/api/runs/*`):** Uses `SessionStore` (`backend/src/services/session-store.ts`), `RunService` (`backend/src/services/run.service.ts`), and `applyTurnTransition` (`backend/src/domain/state-machine.ts`) with strict `3`-turn, `2`-hint, and `1`-clarification rules.
- **Learning AI Teacher (`/api/learn/*`):** Uses `LearnSessionStore` (`backend/src/learn/learn-session.store.ts`) with a separate `learningSessions` `Map`, a 14-lesson beginner prompt (`backend/src/learn/learn-teacher.prompt.ts`), and zero turn/hint limits or competition labels.

## Onboarding & Document Comprehension Gate

```
KnowledgeAssessment (EN/HI)
  |-- Option 1 ("I know Binary Search") ---------> Confirm Practice ---> Practice Chat
  |-- Option 2 ("I know a little...") -----------> LearningDocumentPage -> Comprehension Check
  |-- Option 3 ("I don't know...") --> Choice ---> LearningDocumentPage  (Yes -> Practice Chat)
                                              \--> LearningChatPage      (No  -> LearningChatPage)
```

Navigation state is persisted in `sessionStorage` (`bs_tutor_active_view`), with a `"Change Learning Path / Start Over"` control in the top bar.

## Multi-Provider AI Rotation & Resilience (`backend/src/ai/provider-rotator.ts`)

`ProviderRotator` maintains an ordered failover chain of configured `(provider, keyIndex)` slots:
1. **Gemini** (`gemini-3.5-flash-lite` via `@google/genai`)
2. **Cloudflare Workers AI** (`@cf/openai/gpt-oss-120b`)
3. **NVIDIA NIM** (`openai/gpt-oss-120b`)
4. **OpenRouter** (`openai/gpt-oss-120b`)
5. **Dedicated GPT-OSS-120B** (if `GPT_OSS_BASE_URL` & `GPT_OSS_API_KEYS` are set)
6. **Deterministic Offline Fallback** (`buildDeterministicFallback` for Practice Chat; `buildContextAwareTeacherFallback` for Learning AI Teacher)

On HTTP `429` or quota errors, the failing slot enters a `60s` (or `Retry-After`) cooldown so subsequent requests skip it immediately. OpenAI-compatible calls use native `fetch` with `AbortSignal.timeout(12000)`.

## Frontend UI & Animation Architecture

- **Lenis Smooth Scrolling:** Initialized in `frontend/src/App.tsx` (respecting `prefers-reduced-motion` with `lenis.destroy()` cleanup). Inner chat containers (`Conversation.tsx`, `LearningChatPage.tsx`) and textareas carry `data-lenis-prevent` so Lenis never hijacks chat scrolling.
- **Framer Motion:** `<AnimatePresence mode="wait">` wraps top-level view transitions and `whileTap={{ scale: 0.985 }}` provides tactile feedback on onboarding cards.
- **GSAP:** `gsap.context()` (with `ctx.revert()` cleanup) animates `TutorMascot.tsx` and `SolutionPanel.tsx` array pointer highlights, kept strictly separate from Framer Motion elements.
- **Open Graph:** `frontend/index.html` and `frontend/public/og-preview.svg` provide social preview metadata.
