import { AbcClass, AbcCfg, Plan, Product, Row, Settings } from '../types';

// Fatores iniciais; serão substituídos pelo resultado da simulação de Monte Carlo
export const DEFAULT_SETTINGS: Settings = {
  lead: 5, window: 30, cover: 7, factors: { A: 1.5, B: 1.25, C: 1.125 }, 
  weekdays: 7, useShelf: true, attention: 30, company: 'Mercado Exemplo',
};

// Unidades vendidas nos últimos N dias, somadas da série diária do banco (acima de 180 dias, projeta pela média)
export function soldIn(p: Product, days: number): number {
  const d = Math.max(1, Math.round(days));
  const a = p.daily;
  if (d >= a.length) return Math.round((a.reduce((s, x) => s + x, 0) * d) / a.length);
  let s = 0;
  for (let i = a.length - d; i < a.length; i++) s += a[i];
  return s;
}

// Média e desvio padrão das vendas diárias nos últimos N dias (base para o Monte Carlo)
export function dailyStats(p: Product, days: number) {
  const a = p.daily.slice(-Math.min(Math.max(1, Math.round(days)), p.daily.length));
  const mean = a.reduce((s, x) => s + x, 0) / a.length;
  const sd = Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, a.length - 1));
  return { mean, sd };
}

// ---- Régua automática da Curva ABC (o cliente não edita) ----
// Calibração: A ≥ 20 e B ≥ 7 unidades por semana, para o volume da loja na calibração (V0).
// A régua cresce e diminui junto com o volume semanal da loja: A = 20 × I, B = 7 × I, em que I = V(t) ÷ V0.
export const RULER_BASE = { a: 20, b: 7 };
const SMOOTH_WEEKS = 4; // V(t) = média das últimas 4 semanas
const BAND = 0.05;      // a régua só muda quando o índice varia mais de 5% (evita trocas por ruído)

export interface Ruler { a: number; b: number; v0: number; current: number; index: number; rawIndex: number }

export function computeRuler(products: Product[]): Ruler {
  const base = { a: RULER_BASE.a, b: RULER_BASE.b, v0: 0, current: 0, index: 1, rawIndex: 1 };
  const n = products[0]?.daily.length ?? 0;
  const weeks = Math.floor(n / 7);
  if (weeks < SMOOTH_WEEKS) return base;
  const start = n - weeks * 7; // semanas completas terminando em ontem
  const wk: number[] = [];
  for (let k = 0; k < weeks; k++) {
    let s = 0;
    for (const p of products) for (let d = start + k * 7; d < start + k * 7 + 7; d++) s += p.daily[d];
    wk.push(s);
  }
  const v4 = (t: number) => (wk[t] + wk[t - 1] + wk[t - 2] + wk[t - 3]) / 4;
  const v0 = v4(SMOOTH_WEEKS - 1); // calibração: primeiras 4 semanas do histórico
  if (v0 <= 0) return base;
  let applied = 1;
  for (let t = SMOOTH_WEEKS; t < weeks; t++) {
    const raw = v4(t) / v0;
    if (Math.abs(raw / applied - 1) > BAND) applied = raw;
  }
  return { a: RULER_BASE.a * applied, b: RULER_BASE.b * applied, v0, current: v4(weeks - 1), index: applied, rawIndex: v4(weeks - 1) / v0 };
}

// Curva ABC por consumo: média semanal de unidades vendidas do produto no período comparada com a régua
function classes(products: Product[], days: number, cfg: AbcCfg): Record<string, { cls: AbcClass; weekly: number }> {
  const out: Record<string, { cls: AbcClass; weekly: number }> = {};
  for (const p of products) {
    const weekly = (soldIn(p, days) * 7) / Math.max(1, days);
    out[p.id] = { cls: weekly >= cfg.a ? 'A' : weekly >= cfg.b ? 'B' : 'C', weekly };
  }
  return out;
}

export function analyze(products: Product[], days: number, cfg: AbcCfg, plan: Plan): Row[] {
  const cD = classes(products, days, cfg);
  const cW = days === plan.window ? cD : classes(products, plan.window, cfg);
  return products
    .map((p) => {
      const sold = soldIn(p, days);
      const soldW = soldIn(p, plan.window);
      // Consumo diário = vendas na janela ÷ dias trabalhados na janela
      const consumo = soldW / ((plan.window * plan.weekdays) / 7);
      // O fator de segurança depende da classe ABC calculada na janela de consumo
      const factor = plan.factors[cW[p.id].cls];
      // Estoque mínimo = consumo diário × lead time × fator (ou ajuste manual)
      const minCalc = Math.ceil(consumo * plan.lead * factor);
      const minStock = plan.minOv[p.id] ?? minCalc;
      // Reposição = dias de cobertura × consumo diário − estoque (cobertura = menor entre dias sem repor e validade)
      const cover = plan.useShelf ? Math.min(plan.cover, p.shelf) : plan.cover;
      const sug = Math.max(0, Math.ceil(cover * consumo - p.stock));
      const status = p.stock <= minStock ? 'critico' : p.stock <= Math.ceil(minStock * (1 + plan.attention / 100)) ? 'atencao' : 'normal';
      return { ...p, minStock, sigma: dailyStats(p, plan.window).sd, sold, abc: cD[p.id].cls, weekly: cD[p.id].weekly, consumo, factor, minCalc, cover, sug, needs: p.stock <= minStock && sug > 0, status } as Row;
    })
    .sort((a, b) => b.sold - a.sold);
}

export const countBy = (rows: Row[]): Record<AbcClass, number> => ({
  A: rows.filter((r) => r.abc === 'A').length,
  B: rows.filter((r) => r.abc === 'B').length,
  C: rows.filter((r) => r.abc === 'C').length,
});
