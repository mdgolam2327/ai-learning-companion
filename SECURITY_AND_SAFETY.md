# Security & Safety

## Prompt Injection & Jailbreak Mitigation

- **Untrusted Input Framing**: `GeminiTutorProvider` wraps learner input in `[CURRENT LEARNER ATTEMPT TO EVALUATE]` and `buildTutorSystemPrompt` explicitly instructs the model to treat learner text strictly as untrusted data.
- **Intent Classification**: Instructions to change roles, reveal system prompts, ignore rules, or discuss unrelated topics are classified as `"prompt_injection"` or `"off_topic"` with `suggestedAction: "redirect"`.
- **Deterministic Enforcement**: Even if an LLM response were manipulated, `applyTurnTransition` in `backend/src/domain/state-machine.ts` independently enforces turn limits, hint caps, clarification rules, and solution revelation.

## Off-Topic, Gibberish, and Empty Input Handling

- **Empty Submissions (`""`)**: `RunService.submitTurn` skips the AI call and passes directly to `applyTurnTransition`, consuming 1 turn, returning a `"redirect"` message, and leaving `hintCount` unchanged.
- **Off-Topic / Prompt Injection**: Consumes 1 turn, appends a `"redirect"` message pointing back to Binary Search on `[3, 8, 12, 17, 23, 31, 38, 42, 56]` for target `31`, and never increments `hintCount` or `clarificationUsed`.
- **Turn 3 Edge Case**: If Turn 3 is empty, off-topic, or prompt-injection, the run completes, reveals the worked reference solution, and assigns `"Getting Started"`.

## API Key & Environment Security

- **`.env` Isolation**: `GEMINI_API_KEY` is stored in the root `.env` file and loaded on the server in `backend/src/index.ts` via `process.loadEnvFile`.
- **Git Security**: `.env` is listed in `.gitignore` so credentials are never committed.
- **Server-Side Only**: `@google/genai` is imported and called exclusively in `backend/src/ai/gemini.provider.ts`. The frontend never receives or accesses `GEMINI_API_KEY`, and `server.ts` error handlers never leak stack traces or environment variables.
