# ShopKhata

ShopKhata is a mobile-first shop accounting application with an Express/MongoDB API and a React/Vite frontend.

## Local setup

Requirements:

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

Install dependencies:

```powershell
Set-Location C:\Projects\shopkhata
npm install
npm install --prefix client
```

Create the backend environment file from the example:

```powershell
Copy-Item server\.env.example server\.env
```

Create the frontend environment file:

```powershell
Copy-Item client\.env.example client\.env
```

Backend `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/shopkhata
PORT=3000
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
FRONTEND_URL=http://localhost:5173
```

Frontend `client/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Start the backend:

```powershell
Set-Location C:\Projects\shopkhata
npm start
```

Start the frontend:

```powershell
Set-Location C:\Projects\shopkhata
npm run dev --prefix client
```

Open `http://localhost:5173`.

## Test and build

Backend tests:

```powershell
Set-Location C:\Projects\shopkhata
npm test
```

Frontend production build:

```powershell
Set-Location C:\Projects\shopkhata
npm run build --prefix client
```

## Deployment

The intended deployment is:

- MongoDB Atlas for the database
- Render for the Express API
- Vercel for the React frontend
- GitHub for source control

### 1. MongoDB Atlas

1. Create a free M0 cluster.
2. Create a database user with a generated password.
3. In Network Access, allow `0.0.0.0/0` because Render does not provide a stable public IP on the free tier.
4. Create a connection string:

```text
mongodb+srv://<database-user>:<password>@<cluster-host>/shopkhata?retryWrites=true&w=majority
```

Replace `<database-user>`, `<password>`, and `<cluster-host>` with Atlas values. URL-encode special characters in the password.

### 2. GitHub

The project is not currently a Git repository. From the project directory:

```powershell
Set-Location C:\Projects\shopkhata
git init
git add .
git commit -m "Prepare ShopKhata for deployment"
git branch -M main
git remote add origin https://github.com/<github-user>/<repository>.git
git push -u origin main
```

Create the GitHub repository before running the remote/push commands. Do not commit `.env` files.

### 3. Render

Create a Render Web Service from the GitHub repository.

Exact settings:

- Runtime: Node
- Root Directory: leave blank
- Build Command: `npm install`
- Start Command: `npm start`
- Instance: Free
- Auto Deploy: Yes
- Health Check Path: `/api/summary?date=2026-12-26`

Set these environment variables in Render:

| Variable | Value |
|---|---|
| `MONGO_URI` | The Atlas `mongodb+srv://.../shopkhata?...` URI |
| `CORS_ALLOWED_ORIGINS` | `https://<your-vercel-project>.vercel.app` |
| `FRONTEND_URL` | `https://<your-vercel-project>.vercel.app` |

Do not set `PORT`; Render supplies it.

The server uses `process.env.PORT` and exits if database connection fails.

### 4. Vercel

Create a Vercel project from the same GitHub repository.

Exact settings:

- Root Directory: `client`
- Framework Preset: Vite
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

Set:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<your-render-service>.onrender.com` |

The `client/vercel.json` rewrite sends refreshes of `/app` routes to `index.html`.

After the Vercel URL exists, update the two Render environment variables:

```text
CORS_ALLOWED_ORIGINS=https://<your-vercel-project>.vercel.app
FRONTEND_URL=https://<your-vercel-project>.vercel.app
```

Use no trailing slash. If you later add a custom domain, add it to `CORS_ALLOWED_ORIGINS` and set `FRONTEND_URL` to that domain.

### 5. Deployment verification

1. Open the Render service URL. It should redirect to the Vercel frontend.
2. Open the Vercel frontend.
3. Open `/app`.
4. Create a fictional customer and transaction.
5. Refresh `/app` and verify the data remains.
6. Refresh `/app/history` and `/app/khata` directly to verify the Vercel rewrite.
7. Check browser Network/CORS errors.

## Environment variables

Backend:

- `MONGO_URI`: MongoDB connection URI
- `PORT`: server port; supplied by Render
- `CORS_ALLOWED_ORIGINS`: comma-separated exact frontend origins
- `FRONTEND_URL`: frontend URL used by the backend root redirect

Frontend:

- `VITE_API_URL`: base URL of the Express API

Environment files are ignored by Git. Never put database passwords or private keys in `VITE_*` variables because browser-visible variables are public.

## Known limits

- No login or authorization
- Demo/fictitious data only
- No production security controls for customer information
- No delete transaction feature
- No automated frontend test suite
- No backup or disaster recovery setup
- MongoDB Atlas and Render free tiers may sleep or have cold-start delay
- `npm audit --omit=dev` currently reports two critical MongoDB driver advisories in Mongoose 8.x. A Mongoose 9 upgrade requires a breaking dependency change and was not applied in this division.
