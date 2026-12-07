export type AbcClass = 'A' | 'B' | 'C';
export type Status = 'critico' | 'atencao' | 'normal';
export type ListKind = 'abc';
export interface Product {
  id: string; code: string; ean: string; name: string; category: string; price: number;
  shelf: number; stock: number; daily: number[]; // vendas por dia, do mais antigo ao mais recente
}
export interface Row extends Product {
  minStock: number; sigma: number; sold: number; abc: AbcClass; weekly: number; consumo: number; factor: number; minCalc: number;
  cover: number; sug: number; needs: boolean; status: Status;
}
export interface Item { row: Row; cls: AbcClass; qty: number }
// Régua da Curva ABC em unidades vendidas por semana: A a partir de a, B a partir de b, C abaixo de b (calculada pelo sistema)
export interface AbcCfg { a: number; b: number }
export interface Settings {
  lead: number; window: number; cover: number; factors: Record<AbcClass, number>;
  weekdays: number; useShelf: boolean; attention: number; company: string;
}
export type Plan = Settings & { minOv: Record<string, number> };
export interface ListEdit { qty: Record<string, number>; removed: string[]; extra: string[] }
export type Orders = Record<ListKind, ListEdit>;
export interface User { name: string; username: string; pin: string }
