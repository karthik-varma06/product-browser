import express from 'express';
import cors from 'cors';
import { query } from './db.js';
import { decodeCursor, encodeCursor } from './cursor.js';

const app = express();

app.use(cors());
app.use(express.json());

function parseLimit(value) {
  const parsed = Number.parseInt(value ?? '', 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 20;
  return Math.min(parsed, 50);
}

function toProductRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    price: Number(row.price),
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

app.get('/health', async (_req, res) => {
  res.json({ ok: true });
});

app.get('/categories', async (_req, res, next) => {
  try {
    const result = await query(
      `
      SELECT DISTINCT category
      FROM products
      ORDER BY category ASC
      `
    );

    res.json({
      categories: result.rows.map((row) => row.category)
    });
  } catch (error) {
    next(error);
  }
});

app.get('/products', async (req, res, next) => {
  try {
    const limit = parseLimit(req.query.limit);
    const category = typeof req.query.category === 'string' && req.query.category.trim()
      ? req.query.category.trim()
      : null;

    const cursor = typeof req.query.cursor === 'string' && req.query.cursor.trim()
      ? decodeCursor(req.query.cursor.trim())
      : null;

    const snapshot = cursor?.snapshot ?? new Date().toISOString();
    const cursorUpdatedAt = cursor?.updatedAt ?? null;
    const cursorId = cursor?.id ?? null;

    const conditions = ['updated_at <= $1'];
    const params = [snapshot];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (cursorUpdatedAt && cursorId !== null) {
      params.push(cursorUpdatedAt);
      params.push(cursorId);
      conditions.push(`(updated_at, id) < ($${params.length - 1}, $${params.length})`);
    }

    params.push(limit + 1);

    const result = await query(
      `
      SELECT id, name, category, price, created_at, updated_at
      FROM products
      WHERE ${conditions.join(' AND ')}
      ORDER BY updated_at DESC, id DESC
      LIMIT $${params.length}
      `,
      params
    );

    const rows = result.rows.map(toProductRow);
    const hasMore = rows.length > limit;
    const pageItems = hasMore ? rows.slice(0, limit) : rows;

    const lastItem = pageItems[pageItems.length - 1];

    const nextCursor = hasMore && lastItem
      ? encodeCursor({
          snapshot,
          updatedAt: lastItem.updated_at,
          id: lastItem.id
        })
      : null;

    res.json({
      products: pageItems,
      nextCursor,
      snapshot,
      hasMore
    });
  } catch (error) {
    next(error);
  }
});

// Simple helper to clear the table during local testing.
app.post('/admin/reset', async (_req, res, next) => {
  try {
    await query('TRUNCATE TABLE products RESTART IDENTITY');
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(400).json({
    error: error.message || 'Something went wrong'
  });
});

export default app;
