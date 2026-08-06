# Nirali Purchase Orders

Simple purchase-order app for Nirali (INR). Shared company password, multi-item orders, suppliers, archive, and PDF export.

## Cloud deploy (Vercel + Neon)

1. Create a free [Neon](https://neon.tech) Postgres database and copy the connection string.
2. Push this project to GitHub (or deploy from the Vercel dashboard).
3. Import the project in [Vercel](https://vercel.com).
4. In Vercel → Project → Settings → Environment Variables, set:

```
APP_PASSWORD=your-company-password
SESSION_SECRET=a-long-random-secret
DATABASE_URL=your-neon-connection-string
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
```

5. In Vercel → Storage, create a **Blob** store and link it to the project (this sets `BLOB_READ_WRITE_TOKEN`).
6. Deploy. Vercel runs `prisma db push` on build to create tables.
7. Open your `*.vercel.app` URL and sign in with `APP_PASSWORD`.

## Local development

1. `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your Neon Postgres URL (same cloud DB is fine).
3. `npx prisma db push`
4. `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

Without `BLOB_READ_WRITE_TOKEN`, images save to `public/uploads/` locally.

## What works

- Shared password login
- Supplier create / edit / archive / restore
- Multi-item purchase orders (design #, category, description, qty, sets, unit price, images)
- Auto PO numbers like `PO-20260806-001`
- History, edit, archive
- Export PDF (Print → Save as PDF)
