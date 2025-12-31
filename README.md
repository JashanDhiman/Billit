# Billit — Smart Billing for Indian Businesses

Real-time billing, profit tracking, and udhar (credit) management for Indian shopkeepers, traders, and freelancers.

## Quick Start

```bash
# 1. Copy environment variables
cp .env.example .env.local
# Edit .env.local with your database credentials

# 2. Install dependencies
npm install

# 3. Start PostgreSQL and Redis (Docker)
docker run -d --name billit-pg -e POSTGRES_DB=billit -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:16-alpine
docker run -d --name billit-redis -p 6379:6379 redis:alpine

# 4. Run migrations and seed
npx prisma migrate dev --name init
npx prisma db seed

# 5. Start dev server
npm run dev
```

Open http://localhost:3000 and login with:

- Email: demo@billit.in
- Password: demo1234

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL via Prisma ORM
- **Cache**: Redis
- **Auth**: JWT + HttpOnly cookies

## Features

- Invoice creation with live profit preview
- UPI payment links + QR code generation
- Udhar (credit) tracking with WhatsApp reminders
- Real-time dashboard with revenue + profit stats
- Public shareable invoice links
- Mobile-first responsive design

## Deploy to Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway add postgresql
railway add redis
railway variables set JWT_SECRET=$(openssl rand -hex 32)
railway variables set JWT_EXPIRES_IN=7d
railway variables set NEXT_PUBLIC_APP_NAME=Billit
railway up
```
