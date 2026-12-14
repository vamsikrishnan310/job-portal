# Job portal backend

NestJS API with Prisma and a local SQLite database. The starter models companies, jobs, and applications.

## Run locally

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

The API runs at `http://localhost:3001`. `GET /api/health` and `GET /api/jobs` are public. `POST /api/auth/login` accepts `username` and `password`; send its token as `Authorization: Bearer <token>` to protected endpoints. `POST /api/auth/register` creates candidate accounts.

Protected routes include `GET /api/dashboard`, `GET /api/auth/me`, `PUT /api/profile`, `GET /api/applications`, `PATCH /api/applications/:id/status`, `POST /api/jobs`, `GET /api/jobs/:id/eligibility`, `POST /api/jobs/:id/apply`, `GET/POST /api/recruiters`, and `POST /api/admins`. The backend checks the role and organization on each request. Recruiter and admin applicant responses mask email and mobile before sending them to the browser.

The seed is safe to run again. It supplies three organizations, 11 jobs, 15 candidate profiles, and 20 applications using synthetic contact details; existing review statuses are preserved. SQLite data stays in `prisma/dev.db` and is excluded from Git. Set a long random `SESSION_SECRET` in `.env` before sharing the app. The supplied development passwords are intentionally weak and must be changed before deployment.

For the super admin, organization admin, recruiter, and candidate roles, see [Accounts and permissions](../README.md#accounts-and-permissions).