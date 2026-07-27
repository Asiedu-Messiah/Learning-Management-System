# API Reference

Base URL: `http://localhost:4000/api`

All protected routes require: `Authorization: Bearer <accessToken>`

---

## Auth

| Method | Endpoint                  | Auth | Description              |
|--------|---------------------------|------|--------------------------|
| POST   | /auth/register            | No   | Register new user        |
| POST   | /auth/login               | No   | Login                    |
| POST   | /auth/refresh             | No   | Refresh access token     |
| GET    | /auth/verify-email        | No   | Verify email token       |
| POST   | /auth/forgot-password     | No   | Send reset email         |
| POST   | /auth/reset-password      | No   | Reset password           |
| GET    | /auth/me                  | Yes  | Get current user         |

---

## Courses

| Method | Endpoint                        | Auth            | Description              |
|--------|---------------------------------|-----------------|--------------------------|
| GET    | /courses                        | No              | List/search courses      |
| GET    | /courses/:id                    | No              | Get course details       |
| POST   | /courses                        | INSTRUCTOR/ADMIN| Create course            |
| PUT    | /courses/:id                    | INSTRUCTOR/ADMIN| Update course            |
| PATCH  | /courses/:id/publish            | INSTRUCTOR/ADMIN| Toggle publish           |
| DELETE | /courses/:id                    | ADMIN           | Delete course            |
| GET    | /courses/instructor/mine        | INSTRUCTOR/ADMIN| Get own courses          |

### Query params for GET /courses
- `search`, `category`, `difficulty`, `minPrice`, `maxPrice`, `language`, `page`, `limit`

---

## Lessons

| Method | Endpoint                              | Auth            | Description     |
|--------|---------------------------------------|-----------------|-----------------|
| GET    | /courses/:courseId/lessons            | Yes             | Get lessons     |
| POST   | /courses/:courseId/lessons            | INSTRUCTOR/ADMIN| Create lesson   |
| PUT    | /courses/:courseId/lessons/:lessonId  | INSTRUCTOR/ADMIN| Update lesson   |
| DELETE | /courses/:courseId/lessons/:lessonId  | INSTRUCTOR/ADMIN| Delete lesson   |

---

## Enrollments

| Method | Endpoint                        | Auth | Description              |
|--------|---------------------------------|------|--------------------------|
| POST   | /enrollments/:courseId          | Yes  | Enroll (free course)     |
| POST   | /enrollments/:courseId/checkout | Yes  | Stripe checkout (paid)   |
| POST   | /enrollments/webhook            | No   | Stripe webhook           |
| GET    | /enrollments/mine               | Yes  | Get my enrollments       |

---

## Progress

| Method | Endpoint                        | Auth | Description              |
|--------|---------------------------------|------|--------------------------|
| POST   | /progress                       | Yes  | Update lesson progress   |
| GET    | /progress/course/:courseId      | Yes  | Get course progress      |

---

## Quizzes

| Method | Endpoint                                        | Auth            | Description        |
|--------|-------------------------------------------------|-----------------|--------------------|
| GET    | /courses/:courseId/quizzes                      | Yes             | List quizzes       |
| GET    | /courses/:courseId/quizzes/:quizId              | Yes             | Get quiz           |
| POST   | /courses/:courseId/quizzes                      | INSTRUCTOR/ADMIN| Create quiz        |
| POST   | /courses/:courseId/quizzes/:quizId/attempt      | Yes             | Submit attempt     |
| GET    | /courses/:courseId/quizzes/:quizId/attempts     | Yes             | Get my attempts    |

---

## Certificates

| Method | Endpoint                              | Auth | Description              |
|--------|---------------------------------------|------|--------------------------|
| POST   | /certificates/:courseId               | Yes  | Issue certificate        |
| GET    | /certificates/:certificateId/download | No   | Download PDF             |
| GET    | /certificates/mine                    | Yes  | Get my certificates      |
| GET    | /certificates/verify/:certificateId   | No   | Verify certificate       |

---

## Reviews

| Method | Endpoint              | Auth | Description     |
|--------|-----------------------|------|-----------------|
| POST   | /reviews/:courseId    | Yes  | Create/update   |
| GET    | /reviews/:courseId    | No   | Get reviews     |
| DELETE | /reviews/:courseId    | Yes  | Delete review   |

---

## Wishlist

| Method | Endpoint              | Auth | Description         |
|--------|-----------------------|------|---------------------|
| POST   | /wishlist/:courseId   | Yes  | Toggle wishlist     |
| GET    | /wishlist             | Yes  | Get my wishlist     |

---

## Discussions

| Method | Endpoint                                              | Auth | Description       |
|--------|-------------------------------------------------------|------|-------------------|
| GET    | /courses/:courseId/discussions                        | Yes  | List discussions  |
| POST   | /courses/:courseId/discussions                        | Yes  | Create discussion |
| GET    | /courses/:courseId/discussions/:discussionId/replies  | Yes  | Get replies       |
| POST   | /courses/:courseId/discussions/:discussionId/replies  | Yes  | Post reply        |
| DELETE | /courses/:courseId/discussions/:discussionId          | Yes  | Delete discussion |

---

## Uploads

| Method | Endpoint        | Auth            | Description      |
|--------|-----------------|-----------------|------------------|
| POST   | /uploads/image  | INSTRUCTOR/ADMIN| Upload image     |
| POST   | /uploads/video  | INSTRUCTOR/ADMIN| Upload video     |
| POST   | /uploads/pdf    | INSTRUCTOR/ADMIN| Upload PDF       |

---

## Admin

| Method | Endpoint                    | Auth  | Description           |
|--------|-----------------------------|-------|-----------------------|
| GET    | /admin/users                | ADMIN | List all users        |
| PATCH  | /admin/users/:id/role       | ADMIN | Update user role      |
| DELETE | /admin/users/:id            | ADMIN | Delete user           |
| GET    | /admin/analytics            | ADMIN | Platform analytics    |
| GET    | /admin/courses              | ADMIN | All courses           |
| GET    | /admin/categories           | No    | List categories       |
| POST   | /admin/categories           | ADMIN | Create category       |
| GET    | /admin/instructor/analytics | INSTRUCTOR/ADMIN | Instructor stats |
