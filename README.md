# Job Portal

A job application portal starter with a React, TypeScript, and Vite frontend and a NestJS, Prisma, and SQLite backend. See [frontend/README.md](frontend/README.md) and [backend/README.md](backend/README.md) for setup.

## Accounts and permissions

The product has two customer account groups plus a platform operator role:

| Role | Scope | Main responsibilities |
| --- | --- | --- |
| Super admin | Entire platform | See product-wide statistics, manage organization admin accounts, and oversee the portal. |
| Organization admin | One organization | Manage that organization's recruiter accounts and oversee its job postings and applicants. |
| Recruiter | One organization, under its admin | Create and manage job postings; review applicants for that organization's jobs. |
| Candidate | Their own account | Create and maintain a profile, discover jobs, and apply when they meet the job's eligibility rules. |

The organization admin and recruiter belong to the employer account group. A candidate belongs to the job seeker account group. Treat the super admin as a separate platform role.

### Rules for future development

- Authenticate every account before showing private data or allowing writes. Enforce permissions in the backend for every endpoint; hiding controls in the UI is not sufficient.
- Keep employer data scoped to its organization. Recruiters and organization admins must never see another organization's applicants or private job data.
- In recruiter and organization admin applicant views, return masked email and mobile values from the API. Do not send their raw contact values to those views. Recruiters can still see application status, role applied for, headline, location, experience, skills, and education.
- A candidate can edit only their own profile and see only their own private application history. Recruiters may see candidate information only when it is attached to an application for one of their organization's jobs.
- Store job eligibility criteria as structured data and check them on the server when an application is submitted. Show the candidate which criteria they meet or miss before applying.
- Keep platform-wide statistics in the super admin view. Give organization admins and recruiters statistics limited to their own organization.
- Give each role a tailored dashboard and navigation while keeping the shared design rules below.

The local starter now implements these roles with server-side permission checks and organization-scoped hiring data. Candidates can register, edit their profile, check eligibility, and apply. Eligibility currently checks minimum years of experience, comma-separated required skills, and optional education text. Define any additional criteria and admin approval flow before adding them to job posting.

### Local data

The frontend reads companies, jobs, profiles, and applications from the API. There are no hardcoded fallback records in the browser. `npm run db:seed` in `backend/` adds synthetic but realistic local records across three organizations, 11 jobs, 15 candidate profiles, and 20 applications. Email addresses use `example.com`, and mobile numbers are synthetic. The seed can run again without duplicating records or resetting application review status. The default role credentials below remain available.

Recruiters can post jobs for their organization, filter applicants by job and status, inspect the non-sensitive candidate details, and move applications through `SUBMITTED`, `REVIEWING`, `SHORTLISTED`, or `REJECTED`. Candidate email and mobile are masked in recruiter API responses. This is display masking; the database still stores the original contact values for the candidate account and application.

### Development accounts

Run the backend seed command to create these accounts. These passwords are for local development only; replace them before sharing or deploying the app.

| Role | Username | Password |
| --- | --- | --- |
| Super admin | `superadmin` | `superadmin` |
| Organization admin | `admin` | `admin` |
| Recruiter | `recuitors` | `recuitors` |
| Candidate | `user` | `user` |

The recruiter username keeps the requested spelling. Newly created accounts require passwords of at least eight characters. Candidate self-registration is available on the login page.

## Product and UI direction

Build future pages with the same professional network and job discovery feel as the current dashboard. LinkedIn's desktop navigation and homepage are the reference for the overall interaction pattern: a persistent top navigation bar, prominent search, a central content area, and supporting side panels. Use Job Portal's own name, logo, copy, and assets.

### Layout

- Keep a compact, sticky top bar with the Job Portal mark, job search, and labeled navigation for Home, Jobs, Applications, Alerts, and profile.
- On desktop, use three columns: a narrow profile and quick links panel on the left, the main job or application content in the center, and contextual insights on the right.
- Put the most useful content first in the center column. Show jobs as individual cards with company, title, location, employment type, description, and a clear action.
- Use white cards with subtle borders on a warm light-gray page background. Keep blue for links, active states, and primary actions.
- On smaller screens, let the center column use the available width and remove or reposition the side panels. Keep search and primary navigation usable.

### Recruiter workspace

After recruiter login, use the separate recruiter workspace instead of the candidate-facing layout. Its design has a light workspace canvas, clear hiring metrics, and a compact top header with icon-and-label navigation for Overview, Job postings, and Applicants. Do not add a side menu for these recruiter views. Recruiters should be able to post a job from any view. In Job postings, selecting a job must immediately show only the candidates who applied to that job, with a candidate detail view and review status control. The separate Applicants view supports filtering across jobs and statuses. Keep contact details masked in this workspace. Follow the existing component in [frontend/src/RecruiterWorkspace.tsx](frontend/src/RecruiterWorkspace.tsx) and its styles in [frontend/src/recruiter.css](frontend/src/recruiter.css) for future recruiter features.

Keep recruiter screens compact and calm: use the current 58 px header, restrained 22 px page heading, small but readable controls, thin borders, neutral surfaces, and blue only for active states and primary actions. Prefer dense rows and concise metrics over oversized cards or decorative empty space. Keep the job form and applicant details readable at desktop and mobile widths.

### Interaction rules

- Search should filter or navigate to relevant jobs. Navigation must open a real page or state; avoid controls that look functional but do nothing.
- Make job cards scannable. Keep Save and Apply actions easy to find and give clear feedback after each action.
- Application forms need labeled fields, validation, submission feedback, and useful error messages.
- Show loading, empty, and failed API states. Do not put fallback candidate, company, job, or application records in frontend code; the database seed supplies local development data.
- Use semantic HTML, keyboard-accessible controls, visible focus states, and adequate text contrast.
- As features grow, reuse the header, cards, buttons, spacing, colors, and responsive behavior rather than creating a new visual style for each screen.

The current implementation is in [frontend/src/main.tsx](frontend/src/main.tsx) and [frontend/src/style.css](frontend/src/style.css). The external references are LinkedIn's [navigation guide](https://www.linkedin.com/help/linkedin/answer/a525089) and [homepage overview](https://www.linkedin.com/help/linkedin/answer/a523215).