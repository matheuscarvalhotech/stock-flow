export type AbcClass = 'A' | 'B' | 'C';
export type Status = 'critico' | 'atencao' | 'normal';
export type ListKind = 'std' | 'cus';
export interface Product {
  id: string; code: string; ean: string; name: string; category: string; price: number;
  shelf: number; stock: number; minStock: number; s7: number; s30: number; s90: number; s180: number;
}
export interface Row extends Product {
  sold: number; std: AbcClass; cus: AbcClass; consumo: number; factor: number; minCalc: number;
  cover: number; sug: number; needs: boolean; status: Status;
}
export interface Item { row: Row; cls: AbcClass; qty: number }
export interface CustomCfg { a: number; b: number }
export interface Settings {
  lead: number; window: number; cover: number; factors: Record<AbcClass, number>; basis: ListKind;
  weekdays: number; useShelf: boolean; attention: number; company: string;
}
export type Plan = Settings & { minOv: Record<string, number> };
export interface ListEdit { qty: Record<string, number>; removed: string[]; extra: string[] }
export type Orders = Record<ListKind, ListEdit>;
export interface User { name: string; username: string; pin: string }
