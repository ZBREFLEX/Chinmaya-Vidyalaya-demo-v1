# Chinmaya Vidyalaya frontend deployment

## Vercel

The recommended Vercel project Root Directory is the repository root (`./`). The root `vercel.json` installs and builds the Vite app from `frontend/` and publishes `frontend/dist`. Keep the build command and output directory from that configuration.

Set this Vercel environment variable for every environment that should use the API:

```text
VITE_API_BASE_URL=https://<deployed-backend-host>/api
```

The value is embedded into the frontend at build time, so redeploy after changing it. Never put MongoDB, JWT, Cloudinary, or admin setup secrets in a `VITE_` variable.

The Express API is a long-running Node service and is not included in the static Vercel output. Deploy `backend/` to a Node host such as Render, then set its `FRONTEND_URL` to the Vercel production origin. Set `FRONTEND_URLS` to a comma-separated list if preview origins also need API access.

## Local development

1. Copy `backend/.env.example` to `backend/.env` and set the local MongoDB and Cloudinary values.
2. Set `frontend/.env` with `VITE_API_BASE_URL=http://localhost:5000/api` (or use Vite's `/api` proxy fallback).
3. Run `npm install` in `backend/`, then `npm run dev`.
4. Run `npm install` in `frontend/`, then `npm run dev`.
