# Changelog

All notable milestones in the **AI Learning Companion — Teach, Don't Tell** project.

## [Unreleased]

### Added
- **Initial Socratic Binary Search Practice Tutor**:
  - Deterministic Fastify + TypeScript state machine (`3`-turn limit, `2`-hint limit, `1`-clarification cap, `Show Solution` button, and `"Demonstrated Understanding"` / `"Developing"` / `"Getting Started"` summary labels).
  - Interactive array visualizer (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`) and step-by-step `SolutionPanel`.
- **UI & Motion Upgrade**:
  - Paper-white editorial theme (`#FAF9F6` / `#FFFFFF` / `#E5E5E5`), `Inter` & `JetBrains Mono` typography, and emerald-green `Show Solution` button.
  - `lucide-react` icons, `lenis` smooth scrolling with `data-lenis-prevent` chat scroll isolation, `framer-motion` view transitions, `gsap` array pointer & animated owl mascot (`TutorMascot`), and Open Graph (`og-preview.svg`) social preview tags.
- **Onboarding & Dual-Chat Architecture**:
  - **Feature A**: English/Hindi Knowledge Assessment (`KnowledgeAssessment`), Option 1 confirmation, Option 3 method choice, and shared `LearningDocumentPage` with explicit comprehension check.
  - **Feature B**: Isolated 14-lesson beginner AI Teacher chat (`/api/learn/start`, `/api/learn/message`, `LearningChatPage`) with `sessionStorage` persistence and quick-topic pills.
- **Resilience & Security**:
  - Multi-provider API key rotation and `60s` `429` cooldown failover (`ProviderRotator`) across Gemini (`gemini-3.5-flash-lite`), Cloudflare Workers AI (`@cf/openai/gpt-oss-120b`), NVIDIA NIM (`openai/gpt-oss-120b`), and OpenRouter (`openai/gpt-oss-120b`), plus deterministic fallback.
  - Hardened `.gitignore` and sanitized `backend/.env.example`.
