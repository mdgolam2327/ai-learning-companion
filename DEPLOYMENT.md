# Deployment Guide

## 1. Backend Deployment (Render)

1. Create a new **Web Service** on Render pointing to your GitHub repository.
2. Set **Root Directory** to `backend`.
3. Configure build and start commands:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
4. Set **Environment Variables** in Render:
   - `PORT`: `4000` (or Render's injected `PORT`)
   - `FRONTEND_ORIGIN`: `https://your-app.vercel.app` *(exact Vercel URL, no trailing slash)*
   - `GEMINI_API_KEY`: `your_gemini_api_key_here`
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
   - *(Optional failover keys)*: `GEMINI_API_KEYS`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_KEYS`, `CLOUDFLARE_MODEL`, `NVIDIA_NIM_API_KEYS`, `NVIDIA_NIM_MODEL`, `OPENROUTER_API_KEYS`, `OPENROUTER_MODEL`

## 2. Frontend Deployment (Vercel)

1. Import the same GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Set **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com` *(exact Render URL, no trailing slash)*
5. **Redeploy** after setting or changing `VITE_API_BASE_URL` (Vite embeds `VITE_*` variables at build time).

## 3. Rotating or Adding API Keys Safely

- Never commit `.env` files or real keys into `backend/.env.example`.
- To add backup keys without downtime, add comma-separated keys to `GEMINI_API_KEYS`, `CLOUDFLARE_API_KEYS`, `NVIDIA_NIM_API_KEYS`, or `OPENROUTER_API_KEYS` in Render's Environment tab and save.
