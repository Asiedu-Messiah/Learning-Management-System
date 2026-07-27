# Architecture

## Overview

LearnHub is a monorepo using Turborepo with two main apps:

```
Client (Next.js :3000)  ──►  API (Express :4000)  ──►  PostgreSQL
                                      │
                                      ├──► Cloudinary (media)
                                      ├──► Stripe (payments)
                                      └──► Nodemailer (email)
```

## Frontend Architecture

- **App Router** (Next.js 14) with server and client components
- **TanStack Query** for server state, caching, and mutations
- **Zustand** for client auth state (persisted to localStorage)
- **React Hook Form + Zod** for form validation
- **Axios** with interceptors for token refresh

## Backend Architecture

- **Express.js** REST API with modular route files
- **Prisma ORM** for type-safe database access
- **JWT** access tokens (15m) + refresh tokens (7d)
- **Multer** for file upload handling → Cloudinary
- **Stripe Webhooks** for payment confirmation

## Auth Flow

1. User logs in → receives `accessToken` (15m) + `refreshToken` (7d)
2. Axios interceptor attaches `accessToken` to every request
3. On 401 → interceptor uses `refreshToken` to get new `accessToken`
4. On refresh failure → redirect to `/login`

## Role-Based Access

| Feature              | STUDENT | INSTRUCTOR | ADMIN |
|----------------------|---------|------------|-------|
| Browse courses       | ✅      | ✅         | ✅    |
| Enroll              | ✅      | ✅         | ✅    |
| Create courses       | ❌      | ✅         | ✅    |
| Upload media         | ❌      | ✅         | ✅    |
| Manage all users     | ❌      | ❌         | ✅    |
| View analytics       | ❌      | Own only   | ✅    |
| Delete any content   | ❌      | ❌         | ✅    |
