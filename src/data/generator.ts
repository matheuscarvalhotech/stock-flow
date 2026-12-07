import { Product } from '../types';
import { Seed } from './products';

export const HISTORY_DAYS = 180;
export interface SaleRow { day: string; id: string; qty: number }

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// 180 dias terminando ontem, do mais antigo ao mais recente
export function calendar(today = new Date()): string[] {
  const out: string[] = [];
  for (let i = HISTORY_DAYS; i >= 1; i--) { const d = new Date(today); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); out.push(iso(d)); }
  return out;
}

// gerador pseudoaleatório com semente (mesmos números sempre)
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const WD = [1.2, 0.85, 0.85, 0.9, 0.9, 1.15, 1.4]; // dom..sáb: mais vendas no fim de semana
const WA = WD.reduce((s, x) => s + x, 0) / 7;
function draw(l: number, r: () => number): number {
  if (l <= 0) return 0;
  if (l > 25) { const z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()); return Math.max(0, Math.round(l + Math.sqrt(l) * 1.4 * z)); }
  const L = Math.exp(-l); let k = 0, p = 1;
  do { k++; p *= r(); } while (p > L);
  return k - 1;
}

// Vendas diárias fictícias: média do produto × padrão da semana × tendência leve × ruído
export function generateSales(seeds: Seed[], days: string[]): SaleRow[] {
  const rows: SaleRow[] = [];
  seeds.forEach((s, si) => {
    const r = rng(1000 + si * 97);
    const trend = (r() - 0.5) * 0.5;
    days.forEach((day, i) => {
      const wd = new Date(day + 'T12:00:00').getDay();
      const lam = s.rate * (WD[wd] / WA) * (1 + trend * (i / (days.length - 1) - 0.5));
      const qty = draw(lam, r);
      if (qty > 0) rows.push({ day, id: s.id, qty });
    });
  });
  return rows;
}

// Monta os produtos com a série diária (índice 0 = dia mais antigo, último = ontem)
export function toProducts(seeds: Seed[], rows: SaleRow[], days: string[]): Product[] {
  const idx = new Map(days.map((d, i) => [d, i]));
  const daily = new Map(seeds.map((s) => [s.id, new Array<number>(days.length).fill(0)]));
  for (const r of rows) { const i = idx.get(r.day); const a = daily.get(r.id); if (i !== undefined && a) a[i] += r.qty; }
  return seeds.map(({ rate: _rate, ...s }) => ({ ...s, daily: daily.get(s.id)! }));
}
