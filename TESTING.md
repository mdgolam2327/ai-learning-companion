# Testing & QA Matrix

## Automated Backend Test Suite

Run all unit and integration tests:
```bash
cd backend && npm test
```
Current suite: **19 passing tests across 4 test files**:
- `backend/tests/state-machine.test.ts` (6 tests) — Turn limits, hint/clarification caps, Show Solution, and `DomainRuleError` on Turn 4.
- `backend/tests/ai-evaluation.test.ts` (3 tests) — Structured JSON parsing, malformed JSON recovery, and provider-failure fallback.
- `backend/tests/provider-rotator.test.ts` (3 tests) — Multi-provider slot ordering, `429` cooldown skipping, and markdown code-fence stripping.
- `backend/tests/run.routes.test.ts` (7 tests) — End-to-end Fastify `inject()` tests for `/health` and all 6 competition scenarios.

## Manual End-to-End Verification

1. **Onboarding (EN/HI):** Verify Option 1 → Confirmation → Practice Chat; Option 2 → Learning Document; Option 3 → Choice → Learning Document or AI Teacher Chat.
2. **Learning Document Comprehension Check:** Verify `"Yes, I understand. Take me to practice."` opens Practice Chat and `"No, I still don't understand. Explain it to me."` opens AI Teacher Chat.
3. **14-Lesson AI Teacher Chat (`/api/learn/*`):** Verify quick-topic pills, follow-up questions, `sessionStorage` persistence across refresh, and polite redirect on off-topic/prompt-injection inputs.
4. **Practice Chat (`/api/runs/*`):** Verify `Turn 0/3`, `Hints 0/2`, emerald **Show Solution**, empty submission redirect, and off-topic scope warning without incrementing `hintCount`.
5. **UI & Motion:** Verify Lenis page scrolling, `data-lenis-prevent` inside chat transcripts/textareas, Framer Motion view transitions, and GSAP `TutorMascot` / `SolutionPanel` animations.
