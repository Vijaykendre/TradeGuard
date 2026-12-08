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

## Security note

`backend/.env` currently contains a real MongoDB username/password and is
tracked by git. Rotate that database password in MongoDB Atlas and keep
`.env` out of version control before publishing this repository.
