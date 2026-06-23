# Product Browser Prototype

A simple full-stack prototype for browsing about 200,000 products with:

- newest-first sorting
- category filtering
- fast cursor-based pagination
- a small UI to browse the data
- stable browsing while data changes

## Tech stack

Backend:
- Node.js
- Express
- PostgreSQL
- pg
- dotenv
- cors

Frontend:
- React
- Vite
- plain CSS

## Why this design

This task is mostly about backend correctness and pagination.

- **Cursor pagination** is used instead of page numbers because it is faster on large data and avoids duplicate/missing items when browsing.
- **A snapshot timestamp** is included in the cursor so a browsing session sees a stable view of the data even if rows are added or updated while the user is moving through results.
- **Composite indexes** on `(updated_at, id)` and `(category, updated_at, id)` make the main queries fast.
- **Bulk seeding** inserts products in batches, which is much faster than inserting one row at a time.

## Project structure

```text
product-browser-prototype/
├── backend/
│   ├── schema.sql
│   ├── .env
│   ├── package.json
│   ├── src/
│   │   ├── db.js
│   │   ├── cursor.js
│   │   ├── server.js
│   │   └── app.js
│   └── scripts/
│       └── seedProducts.js
└── frontend/
    ├── .env
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js
        └── styles.css
```

## What is included

### Backend
- `GET /health`
- `GET /categories`
- `GET /products`
- `POST /admin/reset` (optional helper for testing)
- seed script for 200,000 products

### Frontend
- category dropdown
- product list
- load more button
- simple light theme
- error / loading states

## Database schema

The schema is in:

`backend/schema.sql`

Run it in PostgreSQL or import it through PGAdmin.

## Setup

### 1) Create the database
Create a PostgreSQL database called `products_db`.

### 2) Run the schema
Use `backend/schema.sql` in PGAdmin or run:

```bash
psql -d products_db -f backend/schema.sql
```

### 3) Start backend
```bash
cd backend
npm install
npm run seed
npm run dev
```

### 4) Start frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment files

Update these values:

- `backend/.env`
- `frontend/.env`

## Cursor pagination behavior

The API returns a `nextCursor` like this:

```json
{
  "snapshot": "2026-06-23T10:00:00.000Z",
  "updatedAt": "2026-06-23T09:58:10.000Z",
  "id": 12345
}
```

This means:
- records are sorted by `updated_at DESC, id DESC`
- each page continues from the last record
- the snapshot freezes the browse session so changing data does not create duplicates or gaps during paging

## Notes

- The UI is intentionally simple because the task is mainly about the backend.
- PGAdmin is totally fine for this prototype.
- If you want a smaller seed first, change `SEED_COUNT` in `backend/.env`.