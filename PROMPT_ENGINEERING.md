# Prompt Engineering & Pedagogical Design

## 1. Socratic Practice Tutor (`backend/src/ai/tutor.prompt.ts`)

The Practice Chat is grounded exclusively in `BINARY_SEARCH_CONCEPT_CARD` (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, 0-based indices `0..8`, target `31`, canonical trace `mid = 4 -> 6 -> 5`, final index `5`, `3` middle elements inspected).

- **3-Turn & 2-Hint Enforcement**: The prompt receives `turnCount`, `hintCount`, `clarificationUsed`, and prior tutor hints so it never repeats itself. The backend state machine (`backend/src/domain/state-machine.ts`) deterministically enforces all limits.
- **No Early Solution Leaks**: Partial answers are marked `"partial"` (never `"correct"`). If the learner already identified `mid = 4`, `array[4] = 23`, and moving right, Hint 1 acknowledges that step and targets `low = mid + 1` and the remaining iterations without revealing `5`.
- **Current-Attempt Isolation**: User input is separated into `[PREVIOUS CONVERSATION HISTORY]` and `[CURRENT LEARNER ATTEMPT TO EVALUATE]` so the model evaluates only the latest submission for correctness.

## 2. Off-Topic Scope Guardrail (`backend/src/domain/off-topic-guard.ts`)

Before calling any AI provider, `isLikelyOffTopic(message)` checks whether non-empty input contains any Binary Search terms (`low`, `high`, `mid`, `index`, `array`, etc.) or problem numbers (`0..8`, `12`, `17`, `23`, `31`, `38`, `42`, `56`). If not—or if an AI provider classifies `intent: "off_topic"`—the backend returns a `redirect` with:

> `"Warning: This AI tutor is built strictly for Binary Search and can only help you with Binary Search concepts and tracing. Please return to tracing binary search for target 31 on [3, 8, 12, 17, 23, 31, 38, 42, 56]."`

Only `turnCount` increments; `hintCount` is never penalized.

## 3. 14-Lesson AI Teacher Curriculum (`backend/src/learn/learn-teacher.prompt.ts`)

The `/api/learn/*` endpoints use a completely separate beginner-friendly system prompt with no 3-turn limit, no 2-hint limit, and no competition labels. It covers a flexible 14-lesson roadmap:
1. What is searching?
2. What is Linear Search?
3. Why do we need Binary Search?
4. What is Binary Search?
5. Why must the array be sorted?
6. Understanding `low`, `high`, and `mid`
7. Midpoint formula `floor((low + high) / 2)`
8. First complete Binary Search walkthrough
9. Updating `low` and `high` (`mid + 1` / `mid - 1`)
10. Target not found (`low > high`, return `-1`)
11. Binary Search pseudocode
12. Binary Search code (line-by-line)
13. Time complexity $O(\log n)$ and iterative space complexity $O(1)$
14. Practice exercises and understanding checks

## 4. Cross-Provider Prompt Compatibility

`ProviderRotator` (`backend/src/ai/provider-rotator.ts`) and `GeminiTutorProvider` (`backend/src/ai/gemini.provider.ts`) normalize prompts and outputs across:
- **Gemini** (`gemini-3.5-flash-lite` via `@google/genai` with `responseSchema`)
- **Cloudflare Workers AI** (`@cf/openai/gpt-oss-120b` via OpenAI-compatible `fetch`)
- **NVIDIA NIM** (`openai/gpt-oss-120b` via OpenAI-compatible `fetch`)
- **OpenRouter** (`openai/gpt-oss-120b` via OpenAI-compatible `fetch`)

For Practice Chat, markdown code fences (` ```json `) are stripped and validated with `AIEvaluationSchema.safeParse()`. For Learning AI Teacher, `generateLearningTeacherReply` returns clean Markdown text without running the Practice Chat schema validator.
