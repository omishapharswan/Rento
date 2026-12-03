# Rento Deployment Guide

Frontend: Vercel. Backend: Render. Database and storage: Supabase. Payments: Razorpay TEST keys only.

## 1. Database (Supabase)

1. Create a project and run `backend/schema.sql` in the SQL editor.
2. Copy the Session pooler connection string. It becomes DATABASE_URL on Render.

## 2. Backend (Render)

1. New > Blueprint, select this repo. Render reads `render.yaml`.
2. Set these environment variables in the Render dashboard:
   - DATABASE_URL: Supabase connection string
   - FRONTEND_ORIGIN: the Vercel URL, for example https://rento.vercel.app (no trailing slash)
   - RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET: test-mode keys
   - JWT_SECRET is generated automatically.
3. The build installs dependencies and runs `scripts/train_all.py`, so the ML models are trained during deploy.
4. Check `https://<service>.onrender.com/health`. It should return {"status": "ok"}.

The free plan sleeps when idle, so the first request after a pause can take about a minute.

## 3. Frontend (Vercel)

1. Import the repo and set Root Directory to `frontend`.
2. Add the environment variable NEXT_PUBLIC_API_URL with the Render service URL.
3. Deploy, then open the site and confirm shops load from the API instead of mock data.

## 4. Secrets

Never commit `.env` files, Razorpay keys or the JWT secret. Keep them in the Render and Vercel dashboards only.
