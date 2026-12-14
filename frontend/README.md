# Job portal frontend

React, TypeScript, and Vite dashboard. It loads live counts, jobs, and applications from the backend.

All displayed records come from API responses. The frontend does not contain fallback company, job, candidate, or application fixtures; run the backend seed for local data.

Follow the [project UI direction](../README.md#product-and-ui-direction) for every new frontend page and component. Keep the current navigation, job card, color, accessibility, and responsive patterns consistent as the portal grows.

The login page, candidate registration, role-specific dashboards, profile editor, recruiter and admin creation forms, job posting, and application views follow [Accounts and permissions](../README.md#accounts-and-permissions).

Recruiter and organization admin application views can filter by job and review status. Applicant cards show masked contact details, profile qualifications, and a status control. Candidate profiles include a mobile number field, whose full value is shown only to the candidate.

Recruiters use a dedicated workspace in `src/RecruiterWorkspace.tsx` with its own responsive layout in `src/recruiter.css`. Its navigation sits in the top header as icon-and-label tabs; keep future recruiter screens in that visual system while the candidate and other roles continue to use the shared portal layout.

On the recruiter Job postings screen, selecting a posting shows that posting's applicants and the selected candidate's qualifications, masked contact details, and application status in the same view.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` requests to the backend on port 3001, so start the backend first. Run `npm run build` to check the production build.