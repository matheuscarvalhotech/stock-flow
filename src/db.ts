import * as SQLite from 'expo-sqlite';
import { SEEDS } from './data/products';
import { calendar, generateSales, toProducts, SaleRow } from './data/generator';
import { Product } from './types';

export interface DbStats { rows: number; units: number; from: string; to: string; products: number }

let dbp: Promise<SQLite.SQLiteDatabase> | null = null;
const getDb = () => (dbp ??= SQLite.openDatabaseAsync('stockflow.db'));

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, code TEXT NOT NULL, ean TEXT NOT NULL, name TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL, shelf INTEGER NOT NULL, stock INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sales (day TEXT NOT NULL, product_id TEXT NOT NULL, qty INTEGER NOT NULL, unit_price REAL NOT NULL, PRIMARY KEY (day, product_id));
  CREATE INDEX IF NOT EXISTS idx_sales_product ON sales (product_id, day);
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`;

async function seed(db: SQLite.SQLiteDatabase, days: string[]) {
  const rows: SaleRow[] = generateSales(SEEDS, days);
  const price = new Map(SEEDS.map((s) => [s.id, s.price]));
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM sales');
    await db.runAsync('DELETE FROM products');
    for (const s of SEEDS) await db.runAsync('INSERT INTO products (id, code, ean, name, category, price, shelf, stock) VALUES (?,?,?,?,?,?,?,?)', [s.id, s.code, s.ean, s.name, s.category, s.price, s.shelf, s.stock]);
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200);
      await db.runAsync(`INSERT INTO sales (day, product_id, qty, unit_price) VALUES ${chunk.map(() => '(?,?,?,?)').join(',')}`, chunk.flatMap((r) => [r.day, r.id, r.qty, price.get(r.id) ?? 0]));
    }
    await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?,?)', ['generated_for', days[days.length - 1]]);
  });
}

async function load(db: SQLite.SQLiteDatabase, days: string[]): Promise<Product[]> {
  const prods = await db.getAllAsync<{ id: string; code: string; ean: string; name: string; category: string; price: number; shelf: number; stock: number }>('SELECT * FROM products ORDER BY CAST(id AS INTEGER)');
  const sales = await db.getAllAsync<{ day: string; product_id: string; qty: number }>('SELECT day, product_id, qty FROM sales WHERE day >= ?', [days[0]]);
  const seeds = prods.map((p) => ({ ...p, rate: 0 }));
  return toProducts(seeds, sales.map((r) => ({ day: r.day, id: r.product_id, qty: r.qty })), days);
}

// Abre o banco; recria o histórico de demonstração quando o dia mudou (janela sempre termina ontem)
export async function initDb(): Promise<Product[]> {
  const db = await getDb();
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(SCHEMA);
  const days = calendar();
  const m = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', ['generated_for']);
  if (m?.value !== days[days.length - 1]) await seed(db, days);
  return load(db, days);
}

export async function rebuildDb(): Promise<Product[]> {
  const db = await getDb();
  const days = calendar();
  await seed(db, days);
  return load(db, days);
}

export async function dbStats(): Promise<DbStats> {
  const db = await getDb();
  const s = await db.getFirstAsync<{ rows: number; units: number | null; from: string | null; to: string | null }>('SELECT COUNT(*) AS rows, SUM(qty) AS units, MIN(day) AS "from", MAX(day) AS "to" FROM sales');
  const p = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM products');
  return { rows: s?.rows ?? 0, units: s?.units ?? 0, from: s?.from ?? '', to: s?.to ?? '', products: p?.c ?? 0 };
}
