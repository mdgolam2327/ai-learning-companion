# AI Learning Companion — Teach, Don't Tell: Socratic Binary Search Tutor

An interactive, Socratic Binary Search learning companion built for the PromptWars competition. Rather than immediately giving away answers, it adapts to each learner's starting knowledge and guides them through Binary Search on `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (0-based indexing, target `31`).

## Complete User Journey

1. **Welcome Knowledge Assessment (Feature A — `KnowledgeAssessment.tsx`):**
   - 3 English/Hindi onboarding options:
     - `"I know Binary Search"` (*जानते हैं*) → Confirmation screen → **Practice Chat**
     - `"I know a little, but I'm not sure"` (*थोड़ा-बहुत जानते हैं, लेकिन sure नहीं हैं*) → **Learning Document**
     - `"I don't know Binary Search"` (*नहीं जानते हैं*) → Choice screen (**Learning Document** or **AI Teacher Chat**)
   - **Shared Learning Document (`LearningDocumentPage.tsx`):** Step-by-step beginner guide using `[4, 9, 15, 22, 30, 41, 55]` (target `41`) with an explicit comprehension check before entering Practice Chat.
2. **Isolated AI Teacher Chat (Feature B — `LearningChatPage.tsx`, `/api/learn/*`):**
   - Dedicated beginner-friendly AI Teacher with a 14-lesson roadmap, quick-topic pills, and `sessionStorage` persistence—100% isolated from Practice Chat state.
3. **Socratic Practice Chat (`App.tsx`, `/api/runs/*`):**
   - Strict `3`-turn limit, `2`-hint limit (`1`-hint cap if a neutral clarification is used in Turn 1), emerald-green **Show Solution** button, and an explicit Binary Search scope warning for off-topic inputs that redirects without deducting hints.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`, `lenis` (smooth scrolling with `data-lenis-prevent` chat isolation), `framer-motion` (view transitions), `gsap` (array pointer & animated owl mascot `TutorMascot`), and Open Graph (`og-preview.svg`) social preview meta tags.
- **Backend:** Node.js, TypeScript (strict), Fastify, `@fastify/cors`, `zod`, `@google/genai` (`gemini-3.5-flash-lite`), Vitest, and multi-provider AI failover rotation (`ProviderRotator`).

## Local Setup & Environment Variables

See `backend/.env.example` for all supported variables:
```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
SESSION_TTL_MS=1800000

GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite

# Optional multi-provider failover:
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id_here
CLOUDFLARE_API_KEYS=your_cloudflare_workers_ai_token_here
CLOUDFLARE_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast
NVIDIA_NIM_API_KEYS=your_nvidia_nim_api_key_here
NVIDIA_NIM_MODEL=nemotron-3.5-rerank-1b
OPENROUTER_API_KEYS=your_openrouter_api_key_here
OPENROUTER_MODEL=openai/gpt-oss-120b
```

Run locally:
```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Documentation

- [ARCHITECTURE.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/ARCHITECTURE.md)
- [PROMPT_ENGINEERING.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/PROMPT_ENGINEERING.md)
- [API.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/API.md)
- [DEPLOYMENT.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/DEPLOYMENT.md)
- [SECURITY_AND_SAFETY.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/SECURITY_AND_SAFETY.md)
- [TESTING.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/TESTING.md)
- [CHANGELOG.md](file:///Users/mdgolamsubhani/Desktop/ai-learning-companion/CHANGELOG.md)

Copyright © 2026 MD Golam Subhani. All Rights Reserved.
