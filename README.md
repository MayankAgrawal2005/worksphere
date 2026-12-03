# WorkSphere — Installation & Setup Guide

Follow these steps to clone, configure, and run the **WorkSphere** backend (`Express` + `Prisma` + `PostgreSQL`) and frontend (`Next.js`) locally.

---

## 1. Prerequisites

Ensure the following are installed and available before starting:

- **Node.js**: `v22.18` (Node.js 22.x LTS) and **npm**
- **Git**
- **PostgreSQL Database**: Local PostgreSQL instance or a hosted PostgreSQL URL (e.g., Supabase)
- **SMTP Credentials**: An SMTP host, port, username, password, and sender address (required for invitation emails)

---

## 2. Clone the Repository

```bash
git clone https://github.com/MayankAgrawal2005/worksphere.git
cd worksphere
```

---

## 3. Backend Installation & Setup

Open a terminal in the `backend` directory:

```bash
cd backend
npm install
```

### 3.1 Configure Backend Environment Variables

Create a `.env` file inside `backend/` (`backend/.env`) with all required variables:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
JWT_SECRET="replace-with-a-strong-secret-at-least-32-characters-long"

SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="your-smtp-email@example.com"
SMTP_PASS="your-smtp-password"
MAIL_FROM="WorkSphere <noreply@example.com>"

# Optional: required only when running npm run seed:platform-admin
PLATFORM_ADMIN_NAME="Platform Admin"
PLATFORM_ADMIN_EMAIL="admin@example.com"
PLATFORM_ADMIN_PASSWORD="StrongPassword123!"
```

> **Variable Notes:**
> - `JWT_SECRET` must be at least **32 characters** long (validated at startup).
> - `SMTP_USER` must be a valid email address, and `FRONTEND_URL` must be a valid URL.
> - **Supabase Note:** If direct database connections (`db.<ref>.supabase.co:5432`) time out on IPv4-only networks (`P1008`), use the Supabase **Session Pooler** connection string with `?sslmode=require`.

### 3.2 Generate Prisma Client & Apply Database Migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

### 3.3 Seed the Initial Platform Admin (Optional)

If you want to create the initial `PLATFORM_ADMIN` account (requires `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, and `PLATFORM_ADMIN_PASSWORD` in `backend/.env`):

```bash
npm run seed:platform-admin
```

### 3.4 Run the Backend Server

Start the development server (runs on `http://localhost:5000` by default):

```bash
npm run dev
```

Or build and start the compiled production bundle:

```bash
npm run build
npm start
```

### 3.5 Run Backend Automated Tests

```bash
npm test
```

---

## 4. Frontend Installation & Setup

Open a **second terminal** in the `frontend` directory:

```bash
cd frontend
npm install
```

### 4.1 Configure Frontend Environment Variables

Create `frontend/.env.local` using `frontend/.env.example` as a template:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4.2 Run the Frontend Application

Start the Next.js development server (runs on `http://localhost:3000`):

```bash
npm run dev
```

Or build and start the production frontend:

```bash
npm run build
npm start
```

Optional lint check:

```bash
npm run lint
```

---

## 5. Verify the Setup

1. Ensure both terminals are running (`backend` on port `5000` and `frontend` on port `3000`).
2. Check the backend health endpoint in your browser or terminal:
   ```bash
   curl http://localhost:5000/api/health
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
