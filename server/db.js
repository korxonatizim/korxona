// Ma'lumotlar bazasi: odatda PostgreSQL, sinovlarda xotiradagi PGlite
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';

const MIG = join(import.meta.dirname, '..', 'db', 'migrations');
pg.types.setTypeParser(20, Number); // bigint so'mda, JS son diapazoniga sig'adi

async function openPg() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  return {
    q: async (sql, params) => (await pool.query(sql, params)).rows,
    exec: (sql) => pool.query(sql),
    async tx(fn) {
      const c = await pool.connect();
      try {
        await c.query('BEGIN');
        const r = await fn(async (sql, params) => (await c.query(sql, params)).rows);
        await c.query('COMMIT');
        return r;
      } catch (e) {
        await c.query('ROLLBACK');
        throw e;
      } finally {
        c.release();
      }
    },
  };
}

async function openLite() {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  const root = join(import.meta.dirname, '..', 'db');
  await db.exec(readFileSync(join(root, 'schema.sql'), 'utf8'));
  await db.exec(readFileSync(join(root, 'seed.sql'), 'utf8'));
  return {
    q: async (sql, params) => (await db.query(sql, params)).rows,
    exec: (sql) => db.exec(sql),
    tx: (fn) => db.transaction((t) => fn(async (sql, params) => (await t.query(sql, params)).rows)),
  };
}

export async function openDb() {
  const db = process.env.PGLITE ? await openLite() : await openPg();
  // Bo'sh bazada (masalan, Neon'da birinchi ishga tushishda) sxema va boshlang'ich ma'lumotni yozadi
  if (!process.env.PGLITE && !(await db.q("SELECT to_regclass('public.users') AS t"))[0].t) {
    const root = join(import.meta.dirname, '..', 'db');
    await db.exec(readFileSync(join(root, 'schema.sql'), 'utf8'));
    await db.exec(readFileSync(join(root, 'seed.sql'), 'utf8'));
  }
  await db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const done = new Set((await db.q('SELECT name FROM schema_migrations')).map((r) => r.name));
  for (const f of readdirSync(MIG).sort()) {
    if (done.has(f)) continue;
    await db.exec(readFileSync(join(MIG, f), 'utf8'));
    await db.q('INSERT INTO schema_migrations (name) VALUES ($1)', [f]);
  }
  return db;
}
