# ADRDE Agra Internal Dashboard Portal

Professional internal workflow portal prototype for ADRDE Agra, built as a React + Tailwind frontend with an Express/MongoDB-ready backend. The app supports real login flows, protected portal state, role-aware workflows, document upload metadata, internal messages, notifications, reports, and a clean government/R&D interface.

## Highlights

- React, Tailwind CSS, React Router, Context API, Axios, Framer Motion, Recharts, jsPDF
- Node.js, Express, JWT auth, bcrypt password hashing, Socket.IO, MongoDB Atlas-ready models
- Local JSON fallback storage when `MONGODB_URI` is not configured
- Horizontal enterprise navbar with working dropdown navigation
- Role-aware portal behavior for Admin, Para Head, Scientist, Technical Engineer / Officer, Staff, Contractual Worker, and Intern
- Meetings, documents, letters, inventory, users, reports, notifications, inbox, profile, calendar, and timeline modules
- Real document upload endpoint storing files in `backend/uploads/`
- Responsive light/dark portal UI with ADRDE and DRDO logo placeholders

## Default Admin

The backend seeds this account on startup:

```text
Name: Abhijeet Kumar
Employee ID: ADRDE-ADMIN-001
Email: abhijeet.kumar@adrde.local
Password: Admin@12345
Role: Admin
```

Change these values through environment variables before production use.

## Local Setup

```bash
npm install
copy .env.example .env
npm run dev:full
```

Frontend: `http://localhost:5173`  
Backend health: `http://localhost:5000/api/health`

To run separately:

```bash
npm run dev:backend
npm run dev:frontend
```

## MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user and allow your Render/local IP in Network Access.
3. Copy the connection string into `.env`:

```text
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-url>/adrde_portal?retryWrites=true&w=majority
```

If `MONGODB_URI` is empty, the backend uses `backend/data/dev-db.json` so the app still persists data locally during prototype work.

## Environment

```text
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
MONGODB_URI=
ADMIN_NAME=Abhijeet Kumar
ADMIN_EMPLOYEE_ID=ADRDE-ADMIN-001
ADMIN_EMAIL=abhijeet.kumar@adrde.local
ADMIN_PASSWORD=Admin@12345
ALLOW_ADMIN_REGISTRATION=false
```

## API Modules

- `/api/auth` registration, login, current user, profile update, forgot/reset password
- `/api/state` authenticated portal state persistence
- `/api/meetings`
- `/api/users`
- `/api/notifications`
- `/api/documents`
- `/api/inventory`
- `/api/messages`
- `/api/letters`
- `/api/reports`

## Deployment

### Vercel Frontend

1. Import the repository into Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variables:

```text
VITE_API_URL=https://your-render-api.onrender.com/api
VITE_SOCKET_URL=https://your-render-api.onrender.com
```

### Render Backend

1. Create a Web Service from the same repository.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add environment variables from `.env.example`.
5. Set `CLIENT_URL` to the deployed Vercel URL.

## Project Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  socket/
  uploads/
  utils/
src/
  assets/
  components/
  context/
  hooks/
  layouts/
  mockData/
  pages/
  services/
  utils/
```

## Build

```bash
npm run build
```
