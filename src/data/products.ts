// Catálogo inicial (carregado no banco SQLite). rate = média diária base usada para gerar o histórico fictício de vendas.
export interface Seed { id: string; code: string; ean: string; name: string; category: string; price: number; shelf: number; stock: number; rate: number }

let n = 0;
// validade média (dias) por categoria
const SHELF: Record<string, number> = { Mercearia: 180, Bebidas: 120, Limpeza: 365, 'Higiene pessoal': 365, Hortifruti: 5, Laticínios: 15, Frios: 12 };
const p = (name: string, category: string, price: number, stock: number, _min: number, _s7: number, s30: number): Seed => {
  n += 1;
  return { id: String(n), code: String(1000 + n), ean: '789' + String(1000000000 + n * 7919).padStart(10, '0'), name, category, price, shelf: SHELF[category] ?? 90, stock, rate: s30 / 30 };
};

export const SEEDS: Seed[] = [
  p('Arroz Tipo 1 — 5kg', 'Mercearia', 27.9, 8, 40, 36, 145),
  p('Feijão Carioca — 1kg', 'Mercearia', 8.5, 55, 35, 28, 112),
  p('Açúcar Refinado — 1kg', 'Mercearia', 4.9, 0, 30, 22, 90),
  p('Óleo de Soja — 900ml', 'Mercearia', 7.2, 70, 25, 14, 58),
  p('Café Torrado — 500g', 'Mercearia', 18.9, 12, 20, 16, 64),
  p('Macarrão Espaguete — 500g', 'Mercearia', 4.5, 80, 30, 0, 0),
  p('Refrigerante Cola — 2L', 'Bebidas', 9.5, 96, 40, 41, 168),
  p('Água Mineral — 1,5L', 'Bebidas', 2.8, 140, 60, 52, 210),
  p('Cerveja Lata — 350ml', 'Bebidas', 3.9, 55, 48, 30, 120),
  p('Suco de Uva — 1L', 'Bebidas', 8.9, 38, 15, 6, 24),
  p('Detergente — 500ml', 'Limpeza', 2.6, 60, 30, 19, 78),
  p('Água Sanitária — 2L', 'Limpeza', 6.5, 6, 12, 5, 19),
  p('Sabão em Pó — 1kg', 'Limpeza', 14.9, 33, 20, 9, 36),
  p('Desinfetante — 500ml', 'Limpeza', 5.9, 0, 10, 2, 8),
  p('Sabonete — 90g', 'Higiene pessoal', 2.5, 120, 50, 24, 96),
  p('Papel Higiênico — 12 rolos', 'Higiene pessoal', 19.9, 28, 24, 17, 70),
  p('Creme Dental — 90g', 'Higiene pessoal', 4.2, 45, 20, 7, 27),
  p('Banana Prata — kg', 'Hortifruti', 6.9, 18, 25, 20, 82),
  p('Tomate — kg', 'Hortifruti', 7.9, 40, 20, 15, 60),
  p('Alface Crespa — un', 'Hortifruti', 3.5, 14, 10, 0, 0),
  p('Leite Integral — 1L', 'Laticínios', 5.4, 35, 60, 60, 240),
  p('Iogurte Natural — 170g', 'Laticínios', 3.2, 48, 24, 10, 41),
  p('Manteiga — 200g', 'Laticínios', 12.9, 9, 12, 8, 33),
  p('Queijo Mussarela — 200g', 'Frios', 13.5, 30, 12, 4, 15),
  p('Presunto Fatiado — 200g', 'Frios', 11.9, 10, 15, 9, 38),
  p('Peito de Peru — 200g', 'Frios', 16.5, 22, 10, 3, 12),
  p('Mortadela — 200g', 'Frios', 7.9, 26, 12, 5, 20),
  p('Biscoito Recheado — 130g', 'Mercearia', 3.1, 65, 30, 31, 128),
  p('Farinha de Trigo — 1kg', 'Mercearia', 5.5, 3, 20, 12, 47),
  p('Shampoo — 350ml', 'Higiene pessoal', 13.9, 25, 10, 4, 16),
  p('Suco de Laranja — 1L', 'Bebidas', 9.9, 40, 20, 8, 30),
];
