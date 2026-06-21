# Blog Platform

A production-oriented MERN blog platform with JWT authentication, role-based authorization, post drafts/publishing, nested comments, profile management, category management, and an admin dashboard.

## Complete Folder Structure

```text
blog-platform/
  client/
    src/
      assets/
      components/
      context/
      hooks/
      pages/
      routes/
      services/
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
    tailwind.config.js
    vite.config.js
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
    server.js
    package.json
  .env.example
  README.md
  package.json
```

## Database Schema

MongoDB is used through Mongoose.

### User

| Field | Type | Notes |
| --- | --- | --- |
| id | ObjectId | Primary identifier |
| name | String | Required |
| username | String | Required, unique, lowercase |
| email | String | Required, unique, lowercase |
| password | String | Hashed with bcrypt, excluded by default |
| role | Enum | `admin`, `author`, `user` |
| profileImage | String | Optional URL |
| bio | String | Optional profile text |
| createdAt | Date | Timestamp |

### Post

| Field | Type | Notes |
| --- | --- | --- |
| id | ObjectId | Primary identifier |
| title | String | Required |
| slug | String | Unique URL slug |
| content | String | Rich HTML content |
| excerpt | String | Optional summary |
| featuredImage | String | Optional URL |
| category | ObjectId | References Category |
| tags | String[] | Lowercase tags |
| author | ObjectId | References User |
| status | Enum | `draft`, `published` |
| views | Number | Incremented on published post read |
| publishedAt | Date | Set when published |
| createdAt | Date | Timestamp |

### Comment

| Field | Type | Notes |
| --- | --- | --- |
| id | ObjectId | Primary identifier |
| post | ObjectId | References Post |
| user | ObjectId | References User |
| content | String | Required |
| parentComment | ObjectId | Optional parent comment |
| status | Enum | `visible`, `hidden` |
| createdAt | Date | Timestamp |

### Category

| Field | Type | Notes |
| --- | --- | --- |
| id | ObjectId | Primary identifier |
| name | String | Required, unique |
| description | String | Optional |

## API Documentation

Base URL: `http://localhost:5000/api`

Authentication uses `Authorization: Bearer <token>`.

### Authentication APIs

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register user or author |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/profile` | Authenticated | Current user, posts, comments |
| PUT | `/auth/profile` | Authenticated | Update profile |
| PUT | `/auth/change-password` | Authenticated | Change password |

### Post APIs

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/posts` | Public/optional auth | List posts with `search`, `category`, `tag`, `page`, `limit`, `sort` |
| GET | `/posts/:identifier` | Public/optional auth | Fetch by slug or id |
| POST | `/posts` | Admin/Author | Create draft or published post |
| PUT | `/posts/:id` | Admin/Author owner | Update post |
| DELETE | `/posts/:id` | Admin/Author owner | Delete post and comments |

### Comment APIs

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/comments/post/:postId` | Public | Visible comments for a post |
| GET | `/comments` | Admin | All comments for moderation |
| POST | `/comments` | Authenticated | Create comment or reply |
| PUT | `/comments/:id` | Owner/Admin | Edit comment; admins can hide/show |
| DELETE | `/comments/:id` | Owner/Admin | Delete comment and direct replies |

### User APIs

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/users` | Admin | List users |
| GET | `/users/:id` | Authenticated | View user with posts/comments |
| GET | `/users/authors/:username` | Public | View author profile |
| PUT | `/users/:id` | Admin | Update user or role |

### Category/Admin APIs

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/categories` | Public | List categories |
| POST | `/categories` | Admin | Create category |
| PUT | `/categories/:id` | Admin | Update category |
| DELETE | `/categories/:id` | Admin | Delete unused category |
| GET | `/admin/stats` | Admin | Dashboard analytics |

## Authentication Flow Diagram

```text
Register/Login
    |
    v
Server validates input and password
    |
    v
Password hashed with bcrypt on register
    |
    v
JWT signed with user id
    |
    v
Client stores token and user snapshot
    |
    v
Axios attaches Bearer token
    |
    v
protect middleware verifies JWT
    |
    v
authorize middleware checks role
    |
    v
Controller executes protected action
```

## Installation Guide

1. Install dependencies:

```bash
npm install
npm run install:all
```

2. Create environment files:

```bash
cp .env.example server/.env
cp client/.env.example client/.env
```

3. Start MongoDB locally or provide a hosted MongoDB URI.

4. Seed initial data:

```bash
npm run seed --prefix server
```

5. Start development servers:

```bash
npm run dev
```

Client: `http://localhost:5173`  
API: `http://localhost:5000/api`

Seed users:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `AdminPass123` |
| Author | `avery@example.com` | `AuthorPass123` |
| User | `reader@example.com` | `ReaderPass123` |

## Deployment Guide

### Backend

1. Provision MongoDB Atlas or another MongoDB host.
2. Set production env vars: `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
3. Deploy `server/` to Render, Railway, Fly.io, AWS, Azure, or a Node-capable host.
4. Enable HTTPS and set `CLIENT_URL` to the deployed frontend origin.
5. Run `npm start --prefix server`.

### Frontend

1. Set `VITE_API_URL=https://your-api-domain.com/api`.
2. Run `npm run build --prefix client`.
3. Deploy `client/dist` to Vercel, Netlify, Cloudflare Pages, or static hosting.
4. Configure SPA fallback to `index.html`.

## Testing Strategy

Recommended coverage:

- Unit tests for utilities, validators, and auth token behavior.
- Integration tests for auth, protected routes, post ownership, comment moderation, and admin role changes using Supertest and an in-memory MongoDB.
- Frontend component tests for protected routes, forms, post cards, and comment editing using React Testing Library.
- E2E tests with Playwright for register/login, create draft, publish post, comment/reply, and admin moderation.
- Security checks for invalid JWTs, forbidden role access, duplicate users, malformed ObjectIds, rate limiting, and XSS input.

## Security Notes

- JWT auth with server-side verification.
- bcrypt password hashing with 12 salt rounds.
- Helmet security headers.
- CORS restricted by `CLIENT_URL`.
- Rate limiting.
- Mongo query sanitization.
- Explicit `sanitize-html` handling for safe rich post content and plain text inputs.
- Express validator request validation.
- Secure, non-leaky error handler for production.

## Future Enhancements

- Image upload pipeline with S3/R2 and signed URLs.
- Full moderation workflow with comment reports and audit logs.
- Post revisions and editorial approval queues.
- Email verification and password reset.
- Social sharing metadata and sitemap generation.
- WebSocket notifications for replies.
- Advanced analytics for traffic, retention, and author performance.
- Test suite and CI pipeline.
