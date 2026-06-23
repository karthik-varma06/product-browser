import dotenv from 'dotenv';
import { pool } from '../src/db.js';

dotenv.config();

const TOTAL = Number.parseInt(process.env.SEED_COUNT || '200000', 10);
const BATCH_SIZE = Number.parseInt(process.env.SEED_BATCH_SIZE || '2000', 10);

const categories = [
  'Electronics',
  'Books',
  'Clothing',
  'Furniture',
  'Sports',
  'Toys',
  'Beauty',
  'Home'
];

const nouns = [
  'Atlas', 'Aster', 'Nova', 'Orbit', 'Pulse', 'Vertex', 'Lumen', 'Echo',
  'Mango', 'Nimbus', 'Quartz', 'Slate', 'Halo', 'Drift', 'Peak', 'Swift'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomPrice() {
  return Number((Math.random() * 50000 + 99).toFixed(2));
}

function randomDateWithinDays(daysBack) {
  const now = Date.now();
  const offset = Math.floor(Math.random() * daysBack * 24 * 60 * 60 * 1000);
  return new Date(now - offset);
}

function makeProductName(index) {
  const part1 = nouns[index % nouns.length];
  const part2 = nouns[(index * 7) % nouns.length];
  return `${part1} ${part2} ${index + 1}`;
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query('TRUNCATE TABLE products RESTART IDENTITY');

    let inserted = 0;

    for (let start = 0; start < TOTAL; start += BATCH_SIZE) {
      const count = Math.min(BATCH_SIZE, TOTAL - start);
      const values = [];
      const placeholders = [];

      for (let i = 0; i < count; i++) {
        const index = start + i;
        const name = makeProductName(index);
        const category = categories[index % categories.length];
        const createdAt = randomDateWithinDays(365);
        const updatedAt = new Date(
          createdAt.getTime() + randomInt(0, 180) * 60 * 60 * 1000
        );

        values.push(
          name,
          category,
          randomPrice(),
          createdAt.toISOString(),
          updatedAt.toISOString()
        );

        const base = i * 5;
        placeholders.push(
          `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`
        );
      }

      await client.query(
        `
        INSERT INTO products (name, category, price, created_at, updated_at)
        VALUES ${placeholders.join(', ')}
        `,
        values
      );

      inserted += count;
      console.log(`Inserted ${inserted}/${TOTAL}`);
    }

    console.log('Seed complete');
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
