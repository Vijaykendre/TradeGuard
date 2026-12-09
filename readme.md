# Zerodha Clone (MERN)


## Project layout

| Folder      | What it is                                   | Default URL           |
| ----------- | -------------------------------------------- | --------------------- |
| `frontend`  | Public landing page (React + Bootstrap)      | http://localhost:3000 |
| `dashboard` | Trading dashboard (React + MUI + Chart.js)   | http://localhost:3001 |
| `backend`   | REST API (Express + Mongoose)                | http://localhost:3002 |

## Running the project

### 1. Backend

```bash
cd backend
npm install
npm start          # nodemon index.js
```

`backend/.env` must contain a `MONGO_URL` connection string. Copy the template
first:

```bash
cd backend
cp .env.example .env
```

Then edit `.env` with your own MongoDB URL. To load the demo
holdings/positions shown in the dashboard:

```bash
npm run seed
```

### 2. Landing page

```bash
cd frontend
npm install
npm start
```

### 3. Dashboard

The dashboard uses port 3001 so it does not clash with the landing page:

```powershell
# PowerShell
cd dashboard
npm install
$env:PORT=3001; npm start
```

```bash
# bash
cd dashboard
npm install
PORT=3001 npm start
```

## Accounts (signup / login)

The landing page (`/signup` and `/login`) saves accounts to the `users`
collection through the backend. Passwords are hashed with
`passport-local-mongoose` (no plain text is stored) and the API keeps a signed
session cookie, so the dashboard can show the signed-in user in the top-right
menu.

| Method | Route     | Purpose                                                       |
| ------ | --------- | ------------------------------------------------------------- |
| POST   | `/signup` | Create an account: `fullName`, `email`, `mobile`, `password`   |
| POST   | `/login`  | Start a session: `email`, `password`                           |
| GET    | `/me`     | Return the currently signed-in user                            |
| POST   | `/logout` | Destroy the session                                            |

`backend/.env` also needs `SESSION_SECRET` (any long random string) and
`CORS_ORIGINS` (defaults to `http://localhost:3000,http://localhost:3001`); see
`backend/.env.example`.

## Portfolios and simulated trading

- Every holding row has a `userId`, so a user can only ever read or trade their
  own portfolio. All portfolio/trading routes require a signed-in session and
  ignore any user id sent by the client.
- New accounts start with **₹1,00,000** virtual cash and an empty portfolio.
- The dashboard opens in a new tab after login using the existing session
  cookie — no token is passed in the URL.
- Orders are executed at the server-side simulated price from
  `backend/data/stocks.js`; the browser price is display-only.
- Buys/sells update the balance and holdings atomically (MongoDB transactions
  on Atlas, with a safe fallback for standalone local MongoDB).
- A client-generated `requestId` makes retries and double clicks idempotent.

| Method | Route             | Purpose                                        |
| ------ | ----------------- | ---------------------------------------------- |
| GET    | `/allHoldings`    | Holdings of the signed-in user                 |
| GET    | `/orders`         | Transaction history of the signed-in user      |
| POST   | `/trade/buy`      | `name`, `qty`, `requestId` → buy at market price |
| POST   | `/trade/sell`     | `name`, `qty`, `requestId` → sell owned shares   |
| POST   | `/newOrder`       | Backwards-compatible alias for buy/sell        |

If you are upgrading a database created before portfolios were owned by users,
run the one-off migration once (it assigns a starting balance and any legacy
rows that can be attributed safely):

```bash
npm run migrate
```

To give one account the demo portfolio (new accounts stay empty):

```bash
SEED_USER_EMAIL=you@example.com npm run seed
```

## Fixes applied

- Imported **Bootstrap 5** and **Font Awesome** — the whole landing page uses
  Bootstrap classes (`container`, `row`, `col-*`, `btn`, `p-*`, `mt-*`, `fa`
  icons), but neither stylesheet was ever loaded, so the page rendered as
  unstyled HTML.
- Added the missing `media/images` assets used by the landing page.
- Replaced invalid React `class=` attributes with `className=` and fixed all
  empty `href=""` values.
- Added a real `/signup` page (the file was empty, which crashed that route).
- Removed the duplicated Navbar/Footer on the home page and made the navbar
  links use React Router (`/about`, `/product`, `/pricing`, `/support`,
  `/signup`).
- Fixed the dashboard Buy window: it called
  `GeneralContext.closeBuyWindow()` on the context object instead of consuming
  the context with `useContext`, and used `<Link>` without a valid `to` prop.
- Fixed the dashboard `itemInfo` → `item-info` class mismatch, table markup,
  and made the Holdings totals/P&L calculate from the fetched data.
- Hardened the backend: awaited/validated order saves, added async error
  handling, and only start listening after MongoDB connects.
- Added real authentication: `/signup` and `/login` now store users in MongoDB
  with hashed passwords and a session cookie, and the dashboard shows the
  signed-in user.
- Made holdings user-specific and added simulated buy/sell trading with virtual
  balance, transaction history and duplicate-request protection.

## Security note

`backend/.env` currently contains a real MongoDB username/password and is
tracked by git. Rotate that database password in MongoDB Atlas and keep
`.env` out of version control before publishing this repository.
