# 🍕 PizzaHub — Client (Next.js)

PizzaHub is a role-based pizza ordering & delivery platform. Customers discover local pizza shops, browse menus and place orders with a delivery date and address. Vendors (restaurants) publish menu items and manage orders, and can upgrade to **Premium** with Stripe. Admins moderate users, menu items and view transactions.

- **Live site:** https://pizzahub-client-hazel.vercel.app
- **Client repository:** https://github.com/SaifulIslam48/pizzahub-client
- **Server repository:** https://github.com/SaifulIslam48/pizzahub-server
- **Server (live API):** https://pizzahub-new-server.onrender.com

## Important features
- Better Auth (email/password + Google OAuth), role chosen at sign-up (Vendor / Customer). **Admins can never register publicly** — the admin is seeded with a script.
- Role-based dashboards (Customer / Vendor / Admin). Roles are verified on the **server** (dashboard layouts + Express API), not just hidden in the UI.
- Browse menu (public): search, category/location filter, price range, sort by price, pagination, loading + empty states.
- Item details (private) with multi-image gallery and order form (delivery date, address, message).
- Vendor: add/edit/delete items (images uploaded to **ImgBB**), manage availability, accept/reject orders, Free vs Premium plan.
- Stripe Checkout subscription. **Premium is activated only after a verified Stripe webhook**, never from the success redirect.
- Admin: block/unblock users, approve/reject/deactivate/delete items, read-only transactions.
- Dark / light mode, order status timeline, Framer Motion animations, toast notifications, custom 404 + error pages, fully responsive.

## Tech stack (npm packages)
`next` · `react` · `react-dom` · `typescript` · `tailwindcss` · `@tailwindcss/postcss` · `better-auth` · `mongodb` · `framer-motion` · `recharts` · `sonner` · `lucide-react` · `@radix-ui/react-dialog` · `@radix-ui/react-dropdown-menu` · `@radix-ui/react-slot` · `@radix-ui/react-label` · `class-variance-authority` · `clsx` · `tailwind-merge` · `tsx` (seed script)

## Environment variables
Create `.env.local` (never commit it). See `.env.example`.

| Name | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | Better Auth secret (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Public URL of this app (no trailing slash) |
| `MONGODB_URI`, `MONGODB_DB` | MongoDB connection (same DB as the server) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `IMGBB_API_KEY` | ImgBB key (used only inside `/api/upload`, never exposed) |
| `NEXT_PUBLIC_API_URL` | URL of the Express server |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | used by `npm run seed:admin` |

## Installation & run locally
```bash
git clone https://github.com/SaifulIslam48/pizzahub-client.git
cd pizzahub-client
npm install
cp .env.example .env.local   # then fill in the values
npm run seed:admin           # creates the admin account (once)
npm run dev                  # http://localhost:3000
```
Start the server repo as well (see its README).

## How the challenges were built
1. **Advanced search & sorting** — `/menu` calls `GET /api/menu?search=&category=&location=&minPrice=&maxPrice=&sort=price_asc|price_desc&page=&limit=`. Search matches name, description, category, location and vendor name (case-insensitive, regex-escaped). The URL is kept in sync so filtered views are shareable.
2. **JWT / token verification** — Better Auth's `jwt` plugin issues a 1-hour JWT (`/api/auth/token`). `lib/api.ts` caches it in memory (never localStorage) and sends `Authorization: Bearer <token>`; on a `401` it fetches a fresh token once. The Express middleware verifies the signature against `/api/auth/jwks` and rejects invalid/expired tokens with `401`. (See the server README for the middleware flow.)
3. **Professional look** — design system ported from the provided design, real food photography, consistent cards, spacing, charts and micro-animations.

## Test accounts
Admin: see submission form · Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC.
