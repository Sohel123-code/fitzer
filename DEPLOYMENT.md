# Deploy Fitzer

## 1. Live camera service

Deploy the `posture-backend` directory as a Docker web service with TLS and WebSocket support.
Use `/health` as the health check. Confirm it returns `{"status":"ok"}` before setting the
WebSocket URL. Only use a host you control because this service receives camera frames.
The Python endpoint currently accepts unauthenticated connections. Restrict access and
rate-limit connections at the host before opening it to the public.

## 2. Vercel

Import the directory containing this guide as the project root. Choose Node.js 22 and Vite.
The included configuration builds the HTML pages into `dist` and serves `/api/ai` as a
Node function. Keep the individual HTML paths. A catch-all rewrite would break sign-in.

In Project Settings → Environment Variables, copy the first three values from the
ignored local `.env` file. Configure each deployment environment separately.

| Name | Value |
| --- | --- |
| `GROQ_API_KEY` | Server-only Groq key. Mark it sensitive. |
| `VITE_SUPABASE_URL` | Fitzer Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public browser key |
| `VITE_POSTURE_WS_URL` | `wss://YOUR-POSTURE-HOST/ws/pose` |

Keep the Google client secret in Supabase. The app uses the signed-in user's permissions.
It does not need a service-role key, database password, or JWT signing secret.
Redeploy after changing environment variables.

## 3. Sign-in and checks

- In Supabase Auth → URL Configuration, set Site URL to your HTTPS deployment origin.
  Add `https://YOUR-DOMAIN/login.html` to the redirect allow list. Keep the local URL for development.
- In Google Auth Platform → Clients → Fitzer Web, add your HTTPS origin. Keep the existing
  Supabase callback. Review the testing audience before public launch.
- Configure a custom SMTP sender in Supabase for public email verification.
- On a phone, test sign-in, a coach question about your streak, diet generation and camera
  access. Check the production WebSocket and confirm the first counted rep appears on the dashboard.
