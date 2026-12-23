# Chinmaya Vidyalaya API deployment

The backend is an Express Node service. Deploy this folder to a managed Node host (for example Render), separately from the static Vite frontend hosted on Vercel.

## Node host setup

- Root directory: `backend`
- Build/install command: `npm ci`
- Start command: `npm start`
- Node version: 22 or newer

Configure these environment variables in the backend host dashboard. Keep all values private:

- `NODE_ENV=production`
- `MONGODB_URI` — production MongoDB Atlas connection string
- `FRONTEND_URL` — exact Vercel production origin, for example `https://school.example`
- `FRONTEND_URLS` — optional comma-separated exact preview origins
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `JWT_SECRET` — random value of at least 32 characters
- `JWT_EXPIRES_IN=1d` (optional)
- `INITIAL_ADMIN_SETUP_KEY` — separate random value of at least 32 characters
- `PORT` — supplied by the host

The service fails startup when required production values are missing. The MongoDB Atlas network access list must permit connections from the selected API host.

## First admin setup and health check

Use the setup key only for the one-time first admin creation. After the account exists, the endpoint refuses further setup. The API health endpoint is `/api/health`; it reports HTTP 503 until MongoDB is connected.
