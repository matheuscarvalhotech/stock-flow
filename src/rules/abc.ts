import { AbcClass, CustomCfg, Plan, Product, Row, Settings } from '../types';

export const DEFAULT_CUSTOM: CustomCfg = { a: 100, b: 10 };
// Fatores iniciais; serão substituídos pelo resultado da simulação de Monte Carlo
export const DEFAULT_SETTINGS: Settings = {
  lead: 5, window: 30, cover: 7, factors: { A: 1.5, B: 1.25, C: 1.125 }, basis: 'std',
  weekdays: 7, useShelf: true, attention: 30, company: 'Mercado Exemplo',
};

// Unidades vendidas em N dias, interpolando entre os pontos conhecidos (0, 7, 30, 90 e 180 dias)
export function soldIn(p: Product, days: number): number {
  const d = Math.max(1, days);
  if (d >= 180) return Math.round((p.s180 * d) / 180);
  const P = [[0, 0], [7, p.s7], [30, p.s30], [90, p.s90], [180, p.s180]];
  for (let i = 1; i < P.length; i++) {
    if (d <= P[i][0]) {
      const [x0, y0] = P[i - 1], [x1, y1] = P[i];
      return Math.round(y0 + ((y1 - y0) * (d - x0)) / (x1 - x0));
    }
  }
  return p.s180;
}

// Curva padrão: participação acumulada do valor vendido (A até 80%, B até 95%, C o restante)
function standard(products: Product[], days: number): Record<string, AbcClass> {
  const vals = products.map((p) => ({ id: p.id, v: soldIn(p, days) * p.price })).sort((a, b) => b.v - a.v);
  const total = vals.reduce((s, x) => s + x.v, 0);
  const out: Record<string, AbcClass> = {};
  let cum = 0;
  vals.forEach((x, i) => {
    if (x.v <= 0 || total <= 0) { out[x.id] = 'C'; return; }
    cum += x.v;
    const pct = (cum / total) * 100;
    out[x.id] = pct <= 80 || i === 0 ? 'A' : pct <= 95 ? 'B' : 'C';
  });
  return out;
}

// Curva personalizada: por unidades. A = acima de a; B = de b até a; C = abaixo de b
export const customClass = (sold: number, c: CustomCfg): AbcClass => (sold > c.a ? 'A' : sold >= c.b ? 'B' : 'C');

export function analyze(products: Product[], days: number, cfg: CustomCfg, plan: Plan): Row[] {
  const stdD = standard(products, days);
  const stdW = days === plan.window ? stdD : standard(products, plan.window);
  return products
    .map((p) => {
      const sold = soldIn(p, days);
      const soldW = soldIn(p, plan.window);
      // Consumo diário = vendas na janela ÷ dias trabalhados na janela
      const consumo = soldW / ((plan.window * plan.weekdays) / 7);
      // O fator de segurança depende da classe (curva escolhida) calculada na janela de consumo
      const clsF = plan.basis === 'std' ? stdW[p.id] : customClass(soldW, cfg);
      const factor = plan.factors[clsF];
      // Estoque mínimo = consumo diário × lead time × fator (ou ajuste manual)
      const minCalc = Math.ceil(consumo * plan.lead * factor);
      const minStock = plan.minOv[p.id] ?? minCalc;
      // Reposição = dias de cobertura × consumo diário − estoque (cobertura = menor entre dias sem repor e validade)
      const cover = plan.useShelf ? Math.min(plan.cover, p.shelf) : plan.cover;
      const sug = Math.max(0, Math.ceil(cover * consumo - p.stock));
      const status = p.stock <= minStock ? 'critico' : p.stock <= Math.ceil(minStock * (1 + plan.attention / 100)) ? 'atencao' : 'normal';
      return { ...p, minStock, sold, std: stdD[p.id], cus: customClass(sold, cfg), consumo, factor, minCalc, cover, sug, needs: p.stock <= minStock && sug > 0, status } as Row;
    })
    .sort((a, b) => b.sold - a.sold);
}

export const countBy = (rows: Row[], k: 'std' | 'cus'): Record<AbcClass, number> => ({
  A: rows.filter((r) => r[k] === 'A').length,
  B: rows.filter((r) => r[k] === 'B').length,
  C: rows.filter((r) => r[k] === 'C').length,
});
