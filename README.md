# LearnHub - Learning Management System

A full-stack LMS built with Next.js, Express, Prisma, and PostgreSQL.

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod, Zustand
- **Backend**: Node.js, Express.js, JWT Authentication
- **Database**: PostgreSQL + Prisma ORM
- **Storage**: Cloudinary (videos, images, PDFs)
- **Payments**: Stripe
- **Email**: Nodemailer

## Project Structure

```
lms/
├── apps/
│   ├── web/          # Next.js frontend (port 3000)
│   └── api/          # Express backend (port 4000)
├── packages/
│   └── types/        # Shared TypeScript types
├── docs/
└── turbo.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Cloudinary account
- Stripe account (for payments)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

**Backend** — copy and fill in `apps/api/.env.example` → `apps/api/.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/lms"
JWT_SECRET="your-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your@email.com"
SMTP_PASS="your-app-password"
CLIENT_URL="http://localhost:3000"
```

**Frontend** — copy `apps/web/.env.example` → `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Set up the database

```bash
cd apps/api
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
```

### 4. Run the development servers

```bash
# From root — runs both frontend and backend
npm run dev
```

Or individually:

```bash
# Backend
cd apps/api && npm run dev

# Frontend
cd apps/web && npm run dev
```

## Seed Accounts

After running `npm run db:seed`:

| Role       | Email                  | Password       |
|------------|------------------------|----------------|
| Admin      | admin@lms.com          | admin123       |
| Instructor | instructor@lms.com     | instructor123  |
| Student    | student@lms.com        | student123     |

## API Endpoints

See [docs/api.md](docs/api.md) for full API reference.

## Features

- 🔐 JWT authentication with refresh tokens
- 👥 Role-based access (Student / Instructor / Admin)
- 📚 Course creation, publishing, and management
- 🎬 Video player with resume, speed controls, progress tracking
- 📊 Quiz system with grading and review
- 🏆 PDF certificate generation with QR verification
- 💳 Stripe payment integration
- ❤️ Wishlist
- ⭐ Reviews and ratings
- 💬 Course discussions
- 📧 Email verification and password reset
- ☁️ Cloudinary file uploads

## Deployment

- **Frontend**: [Vercel](https://vercel.com)
- **Backend**: [Render](https://render.com) or [Railway](https://railway.com)
- **Database**: [Neon](https://neon.tech) or [Supabase](https://supabase.com)
