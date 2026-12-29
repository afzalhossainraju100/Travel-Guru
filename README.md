# JR Tour & Travels — Web Client

React app for JR Tour & Travels: browse Bangladesh tour packages, book or request a custom tour, pay, and track every trip. Admins run the business from the same dashboard.

**Stack:** React 19, Vite, React Router 7, TanStack Query, Tailwind CSS 4 + daisyUI 5, Firebase Auth, Stripe Elements, Recharts, Three.js (react-three-fiber).

## Quick start

```bash
npm install
cp .env.example .env     # Firebase web config, API URL, Stripe publishable key
npm run dev              # http://localhost:5173 (expects the API on http://localhost:3000)
npm run build && npm run lint
```

Only put **public** values in `VITE_*` variables — Vite ships them to every browser. AI and Stripe secret keys belong on the server.

## Project structure

```
src/
  main.jsx            providers: TanStack Query, Auth, Router
  router.jsx          all routes; pages are lazy-loaded (code-split)
  lib/                firebase, api (axios + automatic Firebase token), formatting, validation
  services/index.js   every API call + query keys — components never build URLs
  context/            AuthProvider: Firebase session + profile sync + role
  routes/guards.jsx   PrivateRoute, AdminRoute, GuestRoute
  layouts/            Root (toasts, chat), Main (navbar/footer), Dashboard (role-based sidebar)
  components/         ui/, layout/, packages/, booking/, chat/, three/
  pages/              public pages, auth/, dashboard/ (traveler) and dashboard/admin/
```

## Main flows

| Who | Flow |
|---|---|
| Visitor | Home (3D globe) → Packages (search/filter) → Package details → sign in to book |
| Traveler | Request booking → wait for approval → **Pay now** (Stripe) → guide assigned → invoice → review |
| Traveler | Plan custom tour → receive quote (price + inclusions) → accept/decline → approval → pay |
| Traveler | *Become an admin*: enter the security code + reason → an admin reviews |
| Admin | Overview KPIs & charts → action queue → send quotes, approve/reject, record cash/bKash, assign guides, complete trips → manage packages, guides, blog videos, users & admin requests |

Role checks in the UI are for convenience only; the API enforces every permission.

## Testing payments

With `VITE_STRIPE_PUBLISHABLE_KEY` (client) and `STRIPE_SECRET_KEY` (server) set to **test** keys, use card `4242 4242 4242 4242`, any future expiry, any CVC.

## Deploying

`vercel.json` rewrites all paths to `index.html` so deep links work. Add the deployed URL to the API's `FRONTEND_ORIGINS` and to Firebase → Authentication → Authorized domains.
