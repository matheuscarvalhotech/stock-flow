import { AbcClass, Item, ListEdit, ListKind, Product, Row, Status } from '../types';

export const stockStatus = (p: Product): Status =>
  p.stock <= p.minStock ? 'critico' : p.stock <= Math.ceil(p.minStock * 1.3) ? 'atencao' : 'normal';

export const STATUS_LABEL: Record<Status, string> = { critico: 'Crítico', atencao: 'Atenção', normal: 'Normal' };
export const EMPTY_EDIT: ListEdit = { qty: {}, removed: [], extra: [] };
const PRI: Record<AbcClass, number> = { A: 0, B: 1, C: 2 };
const RANK: Record<Status, number> = { critico: 0, atencao: 1, normal: 2 };

// Entra na lista quem atingiu o estoque mínimo e tem quantidade sugerida (r.needs), mais os adicionados à mão, menos os removidos.
// Prioridade: classe ABC da lista escolhida, depois situação do estoque.
export function replenishList(rows: Row[], kind: ListKind, e: ListEdit): Item[] {
  const out: Item[] = [];
  for (const r of rows) {
    if (e.removed.includes(r.id) || (!r.needs && !e.extra.includes(r.id))) continue;
    out.push({ row: r, cls: r[kind], qty: e.qty[r.id] ?? (r.needs ? r.sug : 1) });
  }
  return out.sort((a, b) => PRI[a.cls] - PRI[b.cls] || RANK[stockStatus(a.row)] - RANK[stockStatus(b.row)] || b.row.sold - a.row.sold);
}
