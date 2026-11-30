# PACE frontend integration notes

This document describes the current frontend/backend authentication and account-approval integration. Keep API payloads aligned with the backend schemas; dashboards outside the live workflows listed here remain previews.

## Runtime configuration

Set `NEXT_PUBLIC_API_BASE_URL` to the backend **origin** (no trailing slash and no `/api` suffix).

- Local development: the frontend runs at `http://localhost:3001` and the backend at `http://localhost:3000`. The frontend dev script uses port 3001 so it does not collide with the backend.
- `frontend/.env.example` sets `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000`; `backend/.env.example` documents the local port, database URL, and allowed frontend origins. Configure your local environment files from these templates.
- Before production, change `NEXT_PUBLIC_API_BASE_URL` to the deployed HTTPS backend origin, `FRONTEND_BASE_URL` to the deployed frontend origin, and backend `ALLOWED_ORIGINS` to the exact deployed frontend origin(s).
- Production authentication uses an HTTP-only `pace_session` cookie. The browser client therefore sends requests with `credentials: "include"`.
- The backend currently sets `SameSite=None; Secure` when `NODE_ENV=production`. Frontend and backend deployment domains must be compatible with browser third-party-cookie restrictions. Prefer same-site subdomains or a same-origin reverse proxy in production.

Start the backend and frontend in separate terminals:

```sh
cd backend
npm run dev
```

```sh
cd frontend
npm run dev
```

Verify the backend at `http://localhost:3000/api/health`; it should return `status: "ok"` and `database: "connected"`. A 404 for `/api/auth/login` on port 3000 usually means the frontend is occupying the backend port. `ERR_CONNECTION_REFUSED` means no backend is listening there.

### Create a local administrator account

The repository does not include mock administrator credentials. If you do not already have an admin account, run this from `backend/` after configuring its local `.env`:

```sh
SUPERADMIN_EMAIL=admin@example.test SUPERADMIN_PASSWORD='choose-a-local-password' npm run create-superadmin
```

This creates the account or updates the password and role of an existing account with that email. Run it only against the intended local database, and never commit real credentials.

## Authentication endpoints already implemented by the backend

| Method | Endpoint | Frontend use |
|---|---|---|
| POST | `/api/auth/login` | Sign in with `email` and `password` |
| POST | `/api/auth/logout` | End the current session |
| GET | `/api/auth/me` | Resolve the current session |
| GET / PATCH | `/api/students/me/profile` | Read/update the authenticated student profile |
| GET / PATCH | `/api/counselors/me/profile` | Read/update the authenticated counselor profile |
| GET / PATCH | `/api/recruiters/me/profile` | Read/update the authenticated recruiter profile |
| GET / PATCH | `/api/mentors/me/profile` | Read/update the authenticated mentor profile from the Industry Mentor workspace |
| POST | `/api/auth/register/student` | Public student registration |
| POST | `/api/auth/register/counselor` | Invitation-based counselor registration |
| POST | `/api/auth/register/recruiter` | Invitation-based recruiter registration |
| POST | `/api/auth/register/admin` | Invitation-based administrator registration |
| POST | `/api/auth/invitations` | Admin creates a recruiter or admin invitation |
| POST | `/api/auth/invitations/counselor` | Admin emails a one-use counselor signup link (expires in 24 hours) |
| GET | `/api/admin/recruiters/pending` | List pending recruiter applications |
| PATCH | `/api/admin/recruiters/:id/approval` | Approve or reject a recruiter |
| GET | `/api/admin/mentors/pending` | List pending Industry Mentor applications |
| PATCH | `/api/admin/mentors/:id/approval` | Approve or reject a mentor |

The API is mounted under `/api` in `backend/src/app.js`.

## Test the approval workflow

1. Sign in with an active `admin` or `superadmin` account and open **Account Approvals** in the administrator dashboard.
2. Create a recruiter invitation using the recruiter's email. This creates an invitation token, not an account; share the token securely.
3. The invitee completes recruiter registration with the same email, token, and the UUID of an existing company. The resulting recruiter profile starts as `pending`.
4. Refresh the approval queue, then approve or reject the application. The decision is saved by the backend; approval also verifies the linked company.

The backend has no public mentor-registration endpoint. The dashboard can approve pending mentor profiles provisioned through the existing administrative process. Student registration is immediate and is not part of an approval queue.

Counselors apply through the dedicated `/auth/register/counselor` page. Their profile remains pending and their account is inactive until an administrator approves it in **Account approvals**. No email invitation or verification service is required.

## Exact registration payloads

All registration requests include `email` and `password`.

**Student** additionally sends `firstName`, `lastName`, `studentNumber`, `course`, `yearLevel` (integer), `phone`, and `address`.

**Counselor** additionally sends the email invitation's hidden `token`, `employeeId`, `department`, and `phone`; the submitted email must match the one approved by the administrator.

**Recruiter** additionally sends `token`, `firstName`, `lastName`, `companyId` (UUID), `jobTitle`, and `phone`.

Counselor and recruiter registration require an invitation token. Counselor signup is available only through the dedicated email link; it is not offered in general registration. Recruiter registration requires an existing company UUID; the UI must not manufacture one. Administrator registration is not exposed as public self-registration. The current backend does not expose a mentor registration endpoint, so mentor accounts must be provisioned through the backend's approved process before sign-in.

## Profile field contracts already implemented

- Student profile: `firstName`, `lastName`, `studentNumber`, `course`, `yearLevel` (integer), `phone`, and `address`.
- Counselor profile: `department`, `phone`, and `isAvailable`.
- Recruiter profile: `firstName`, `lastName`, `jobTitle`, and `phone`; the GET response also includes the linked `company` record.
- Mentor profile: `firstName`, `lastName`, `professionalTitle`, `companyName`, `industry`, `biography`, `expertise`, `phone`, `maxMentees`, and nullable `availabilityNotes`.

The current frontend reads and updates the student profile, reads and updates the counselor availability flag, reads and updates the mentor profile, and reads the recruiter profile and linked company. Recruiter contact fields are editable; the company record itself is read-only because the existing recruiter PATCH schema does not expose company fields.

## Role identifiers

Use the backend values exactly: `student`, `counselor`, `recruiter`, `mentor`, `admin`, and `superadmin`. UI labels such as “Career Counselor” are presentation only. Never authorize access based on a client-side role selector; the backend session and protected API routes remain authoritative.

## Current limitations / integration checklist

- Counselor invitation delivery and recruiter/Industry Mentor approval queues are live. Counselor management, analytics, governance settings, and other dashboard sample figures remain preview-only.
- Pending or rejected recruiters cannot manage jobs or discover student talent. Pending or rejected mentors cannot access mentorship request and active mentorship operations.
- The backend's `/api/auth/me` route is mounted with optional authentication and returns `{ user: null }` when there is no valid session.
- The current login endpoint returns `{ user }` and sets an HTTP-only session cookie.
- Logout returns HTTP 204.
- The current backend CSRF middleware validates the request Origin for state-changing requests when secure cookies are enabled. Keep the frontend origin in `ALLOWED_ORIGINS`.
- Registration endpoints return `{ user }`; registration does not automatically create a login session in the current controller.
- Do not persist passwords, invitation tokens, or session tokens in localStorage/sessionStorage.
- Dashboard demo records remain presentation fixtures until their respective backend endpoints and data contracts are connected. Do not represent fixture values as live institutional data.

## Files that define the contract

- `backend/src/app.js`
- `backend/src/routes/auth.routes.js`
- `backend/src/controllers/auth.controller.js`
- `backend/src/schemas/auth.schemas.js`
- `backend/src/routes/admin.routes.js`
- `backend/src/services/admin.service.js`
- `backend/src/config.js`
- `frontend/src/lib/api/types.ts`
- `frontend/src/lib/api/client.ts`


## Expanded PACE workflow hand-off

For the complete feature-to-service matrix, suggested state transitions, server-side authorization rules, privacy requirements, and integration acceptance checklist, see [PACE Backend Integration Matrix](../docs/PACE-BACKEND-INTEGRATION-MATRIX.md). All proposed service operations in that matrix are explicitly not existing API contracts; confirm them with the backend owner before wiring frontend calls.
