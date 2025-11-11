# Kinote Full-Stack Setup Guide

This guide walks you through setting up the Kinote project locally with Docker or without Docker.

## What Files Were Created

All files have been automatically added to your repository:

### Docker & Environment
- `.dockerignore` — Docker build context filter
- `Dockerfile` — Multi-stage production build for Next.js
- `docker-compose.yml` — Services: MySQL + Next.js app
- `.env.example` — Example environment variables

### Database & Prisma
- `prisma/schema.prisma` — Data models (User, Todo, Streak, etc.)
- `lib/prisma.ts` — Prisma client singleton

### Authentication
- `lib/auth.ts` — JWT sign/verify, cookie helpers
- `lib/middleware.ts` — Access token verification middleware
- `app/api/auth/register/route.ts` — User registration endpoint
- `app/api/auth/login/route.ts` — User login endpoint
- `app/api/auth/refresh/route.ts` — Token refresh endpoint
- `app/api/auth/logout/route.ts` — Logout endpoint

## Prerequisites

Before running the project, ensure you have:

- **Node.js 20+** installed ([download](https://nodejs.org))
- **Docker & Docker Desktop** (for Docker setup) or **MySQL 8.0** (for local setup)
- **Git** installed

## Option 1: Local Development (Without Docker)

### Step 1: Install Dependencies

```powershell
npm install
npm install -D @types/node
```

### Step 2: Create `.env` File

Copy the example file and update it with your local database:

```powershell
cp .env.example .env
```

Edit `.env`:
```env
# Database (local MySQL)
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=kinote_db
MYSQL_USER=kinote
MYSQL_PASSWORD=kinote_pass
DATABASE_URL=mysql://kinote:kinote_pass@localhost:3306/kinote_db

NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT Secrets (use long random strings)
JWT_ACCESS_SECRET=your_long_random_access_secret_here
JWT_REFRESH_SECRET=your_long_random_refresh_secret_here

OPENAI_API_KEY=sk-your_openai_key_here
OPENAI_MODEL=gpt-4o-mini
```

### Step 3: Set Up MySQL Locally

**Option A: Using Laragon (recommended for your setup)**
- Laragon should have MySQL running already
- Connect with: `mysql://kinote:kinote_pass@localhost:3306/kinote_db`
- Create database and user if needed:
  ```sql
  CREATE DATABASE kinote_db;
  CREATE USER 'kinote'@'localhost' IDENTIFIED BY 'kinote_pass';
  GRANT ALL PRIVILEGES ON kinote_db.* TO 'kinote'@'localhost';
  FLUSH PRIVILEGES;
  ```

**Option B: Using Docker for just the database**
```powershell
docker run --name kinote-mysql -e MYSQL_ROOT_PASSWORD=rootpass -e MYSQL_DATABASE=kinote_db -e MYSQL_USER=kinote -e MYSQL_PASSWORD=kinote_pass -p 3306:3306 -d mysql:8.0
```

### Step 4: Generate Prisma Client & Run Migrations

```powershell
npx prisma generate
npx prisma migrate dev --name init
```

This creates the database schema and Prisma client.

### Step 5: Start Development Server

```powershell
npm run dev
```

Visit **http://localhost:3000**

---

## Option 2: Full Docker Setup (Recommended for Production)

### Step 1: Create `.env` File

```powershell
cp .env.example .env
```

Edit `.env` for Docker (use `db` as hostname):
```env
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=kinote_db
MYSQL_USER=kinote
MYSQL_PASSWORD=kinote_pass
DATABASE_URL=mysql://kinote:kinote_pass@db:3306/kinote_db
NEXT_PUBLIC_APP_URL=http://localhost:3000

JWT_ACCESS_SECRET=your_long_random_access_secret_here
JWT_REFRESH_SECRET=your_long_random_refresh_secret_here

OPENAI_API_KEY=sk-your_openai_key_here
OPENAI_MODEL=gpt-4o-mini
```

### Step 2: Build & Start Containers

```powershell
docker compose up --build
```

This will:
- Build the Next.js app image
- Start MySQL container (port 3306)
- Start Next.js app container (port 3000)

### Step 3: Run Migrations (Inside Container)

In a **new PowerShell terminal** while containers are running:

```powershell
docker compose exec app npx prisma migrate deploy
```

If this is the first run and migrations don't exist:

```powershell
docker compose exec app npx prisma migrate dev --name init
```

### Step 4: Access the App

Visit **http://localhost:3000**

### Useful Docker Commands

```powershell
# View logs
docker compose logs -f

# Restart containers
docker compose restart

# Stop containers
docker compose down

# Stop and remove volumes (clears database)
docker compose down -v

# Run a command in the app container
docker compose exec app npm run build
```

---

## Verify Setup

Once running, test the auth API endpoints:

### Register a User

```powershell
$body = @{
    email = "test@example.com"
    password = "password123"
    name = "Test User"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

Expected response (201):
```json
{
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    "createdAt": "2025-11-12T10:00:00.000Z"
  },
  "message": "Registration successful"
}
```

### Login

```powershell
$body = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

Expected response (200):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User"
  }
}
```

---

## Troubleshooting

### "Cannot find module '@prisma/client'"
Install Prisma dependencies:
```powershell
npm install @prisma/client prisma
```

### "Connection timeout to MySQL"
- Check `.env` — ensure `DATABASE_URL` points to correct host/port
- If using Docker: ensure MySQL container is running (`docker compose ps`)
- If local: ensure Laragon MySQL is running

### "Port 3000 already in use"
Stop any existing service on port 3000 or use a different port:
```powershell
npm run dev -- -p 3001
```

### "Cannot GET /api-docs" (Swagger not set up yet)
Swagger docs are implemented in task #8. For now, focus on core backend.

---

## Next Steps

1. ✅ Docker & Docker Compose configured
2. ✅ Prisma schema & auth backend ready
3. 🔄 **Next: Implement Todo CRUD APIs** (task #4)
4. Implement Calendar APIs (task #5)
5. Implement Streak & Activity APIs (task #6)
6. Add AI endpoints & OpenAI wrapper (task #7)
7. Add Swagger documentation (task #8)
8. Build frontend pages (tasks #9, #10, #11)
9. Add tests & CI (task #12)

---

## Quick Reference Commands

### Development
```powershell
npm run dev                      # Start dev server
npm run build                    # Build for production
npm run start                    # Start production server
npx prisma studio              # Open Prisma Studio (DB UI)
npx prisma migrate dev --name <name>  # Create migration
```

### Docker
```powershell
docker compose up --build       # Start all services
docker compose down             # Stop services
docker compose logs -f          # View logs
docker compose exec app npm run dev  # Run command in container
```

### Database
```powershell
npx prisma generate            # Generate Prisma client
npx prisma migrate deploy       # Apply migrations (production)
npx prisma migrate dev          # Create & apply migrations (dev)
npx prisma db seed             # Seed database
```

---

## Need Help?

- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Docker Docs**: https://docs.docker.com
- **OpenAI API**: https://platform.openai.com/docs

Good luck! 🚀
