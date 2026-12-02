# SHOPORA

SHOPORA is a full-stack e-commerce web application. Customers can browse products, search and filter, manage a database-backed cart, check out with Cash on Delivery, and track orders. Administrators manage products, categories, orders, and customers from a separate dashboard.

## Features

**Customer**
- Browse, search, filter (category/price/in-stock), and sort products
- Product details with image gallery, quantity selector, related products
- Shopping cart persisted in MongoDB per user (not just localStorage)
- Checkout with Pakistan-friendly shipping form and Cash on Delivery
- Order history, order details, and order cancellation (restores stock safely)
- Account page, JWT-based auth with persistent sessions

**Admin**
- Dashboard with real stats (products, customers, orders, sales, low stock)
- Product CRUD with image upload, stock, featured/active flags
- Category management (blocks deletion while products are assigned)
- Order management with validated status transitions and payment status
- Customer list with per-customer order history

**Security**
- JWT auth + bcrypt password hashing
- Role-based authorization (admin routes blocked for customers)
- Rate limiting on auth endpoints, Helmet security headers, CORS allow-list
- Server-side price/stock recalculation — frontend totals are never trusted

## Tech Stack

- **Frontend:** React 18 (Vite), React Router DOM, Axios, Context API, Lucide icons
- **Backend:** Node.js, Express.js, JWT, bcrypt, express-validator, Multer
- **Database:** MongoDB with Mongoose

## Folder Structure

```
SHOPORA/
  server/     Express API (models, controllers, routes, middleware, scripts)
  client/     React app (Vite)
```

## Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either:
  - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier, cloud-hosted), or
  - A local MongoDB server (`mongod`)

## 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and set `MONGO_URI` to your Atlas connection string or local instance (default local value already works if you have `mongod` running on the default port), and set a long random `JWT_SECRET`.

Seed the database with sample categories and products:

```bash
npm run seed
```

Create an administrator account (you'll be prompted for name/email/password, or set `ADMIN_NAME`/`ADMIN_EMAIL`/`ADMIN_PASSWORD` in `.env` and it will use those):

```bash
npm run create-admin
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Confirm it's up: `http://localhost:5000/api/health`.

## 2. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

## 3. Using the App

- Visit `http://localhost:5173`, register a customer account, browse products, add to cart, and check out.
- Log in with the admin account you created to reach `http://localhost:5173/admin`.

## Running Tests

```bash
cd server
npm test
```

Runs without needing a live database connection (covers currency/shipping math, slug generation, JWT generation, admin middleware, and core API routing).

## Production Build (frontend)

```bash
cd client
npm run build
npm run preview   # optional local preview of the production build
```

Serve the backend in production with `npm start` inside `server/` (ensure `NODE_ENV=production` and a real `MONGO_URI`/`JWT_SECRET` are set).

## Troubleshooting

| Problem | Fix |
|---|---|
| Backend fails to connect to MongoDB | Check `MONGO_URI` in `server/.env`; confirm Atlas IP allow-list includes your IP, or that `mongod` is running locally |
| Frontend requests fail / CORS errors | Confirm `CLIENT_URL` in `server/.env` matches the frontend's actual URL, and `VITE_API_URL` in `client/.env` points to the running backend |
| "Too many authentication attempts" | Auth endpoints are rate-limited (30 requests/15 min) — wait, or restart the server in development |
| Admin routes return 403 | Make sure you ran `npm run create-admin` and are logged in with that account, not a regular registered account |
| Product images don't show | Seed data uses placeholder SVGs in `client/public/images/`; replace with real images via the admin product form (upload) for production use |

## Submission Checklist (CodeAlpha)

- [ ] Push this repository to GitHub as `SHOPORA`
- [ ] Record a short video walkthrough of the working app
- [ ] Post the video to LinkedIn, tagging @CodeAlpha, with the GitHub repo link
- [ ] Submit via the official CodeAlpha submission form
