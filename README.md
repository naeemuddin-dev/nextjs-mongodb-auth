# Full-Stack Authentication System (Next.js 13)

A Next.js 13 (App Router) full-stack authentication starter with JWT cookies, MongoDB, email verification via Mailtrap, and minimal UI for signup/login/profile flows.

## Tech Stack
- Next.js 13 App Router + TypeScript
- Tailwind CSS + react-hot-toast for UI feedback
- MongoDB + Mongoose for persistence
- JWT (httpOnly cookie) + bcryptjs for auth
- Nodemailer + Mailtrap sandbox for transactional email

## Features
- Signup with username/email/password; passwords hashed with bcrypt before saving.
- Email verification: hashed token stored on the user (`verifyToken` + `verifyTokenExpiry` 1h); email contains `DOMAIN/verifyemail?token=...`; verifying marks `isVerfied` true.
- Login issues a signed JWT (id/username/email) stored as an httpOnly `token` cookie (1 day expiry).
- Logout clears the auth cookie; `/api/users/me` returns the current user (password omitted).
- Route protection via `src/middleware.ts`: `/`, `/profile`, `/profile/[id]` require a valid `token`; `/login`, `/signup`, `/verifyemail` redirect away when already authenticated.
- Minimal pages for signup, login, profile display, and email verification UI.
- Forgot-password flow is **not implemented** yet; left as an assignment.

## Project Structure (key files)
- `src/app/page.tsx` - landing (Next.js starter content).
- `src/app/signup/page.tsx` - signup form (axios to `/api/users/signup`).
- `src/app/login/page.tsx` - login form (axios to `/api/users/login`).
- `src/app/profile/page.tsx` - protected profile shell; fetches `/api/users/me` and links to `/profile/[id]`.
- `src/app/profile/[id]/page.tsx` - shows the dynamic user id from the URL.
- `src/app/verifyemail/page.tsx` - reads `token` from the query and calls `/api/users/verifyemail`.
- `src/app/api/users/signup/route.ts` - create user, hash password, send verification email.
- `src/app/api/users/login/route.ts` - validate credentials, issue JWT cookie.
- `src/app/api/users/logout/route.ts` - clear auth cookie.
- `src/app/api/users/me/route.ts` - return current user (auth via cookie).
- `src/app/api/users/verifyemail/route.ts` - consume verification token and mark user verified.
- `src/dbConfig/dbConfig.ts` - Mongo connection helper.
- `src/helpers/getDataFromToken.ts` - decode JWT from the cookie.
- `src/helpers/mailer.ts` - send verification/reset emails via Mailtrap.
- `src/models/userModel.js` - Mongoose user schema (`isVerfied` flag, token fields).
- `src/middleware.ts` - public/protected route gating based on the `token` cookie.

## Data Model
`users` collection fields: `username` (unique), `email` (unique), `password` (hashed), `isVerfied` (boolean), `isAdmin` (boolean), `forgotPasswordToken`, `forgotPasswordTokenExpiry`, `verifyToken`, `verifyTokenExpiry`.

## Environment Variables
Create a `.env` with (sample values):
```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
TOKEN_SECRET=replace-with-long-random-string
DOMAIN=http://localhost:3000
MAILTRAP_USER=<mailtrap-user>
MAILTRAP_PASS=<mailtrap-pass>
```
`MAILTRAP_*` are recommended; `mailer.ts` currently has placeholder credentials - move them to env for real use. `DOMAIN` is used in verification links; set it to your dev/prod URL.

## Setup & Run
1) Install dependencies: `npm install`
2) Add `.env` with the variables above.
3) Start dev server: `npm run dev`
4) Visit `http://localhost:3000` and use `/signup`, `/login`, `/verifyemail`, `/profile`.

## Auth & Email Flows
- **Signup**: POST `/api/users/signup` -> hashes password -> saves user -> sends verification email with a 1h token.
- **Verify email**: `/verifyemail?token=...` page auto-calls POST `/api/users/verifyemail` -> sets `isVerfied` true and clears token fields.
- **Login**: POST `/api/users/login` -> on success sets httpOnly `token` cookie (JWT). Note: login currently does **not** block unverified users; add a guard if needed.
- **Session check**: GET `/api/users/me` -> returns current user (requires cookie).
- **Logout**: GET `/api/users/logout` -> expires the auth cookie.
- **Middleware**: if no `token`, redirects protected paths to `/login`; if logged in, redirects public paths to `/`.

## API Reference (body -> response highlights)
- `POST /api/users/signup` - `{ username, email, password }` -> creates user, sends verification mail.
- `POST /api/users/login` - `{ email, password }` -> sets `token` cookie, returns success.
- `GET /api/users/logout` - clears cookie.
- `GET /api/users/me` - returns `{ data: user }` without password.
- `POST /api/users/verifyemail` - `{ token }` -> verifies user when token matches and is not expired.

## Email Delivery
Uses Nodemailer with Mailtrap (`host sandbox.smtp.mailtrap.io`, port 2525). Tokens are bcrypt-hashed user ids stored on the user document and embedded in the verification link. Move credentials to env before deploying.

## Development Notes / TODOs
- Implement forgot-password: request email, issue/reset token, page to submit new password, hash and save after token validation.
- Move Mailtrap credentials out of `src/helpers/mailer.ts` into env vars and reference them there.
- Consider enforcing `isVerfied` on login and surfacing clearer UI states/errors.
- Replace the placeholder landing page (`src/app/page.tsx`) with product content.
- Add validations, rate limiting, and tests as you harden the app.
