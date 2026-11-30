import { AbcConfig } from '../types';

// Limites iniciais, independentes por período (editáveis na próxima fase)
export const DEFAULT_ABC: AbcConfig = {
  week: { a: 30, b: 10 },
  month: { a: 100, b: 30 },
  quarter: { a: 300, b: 90 },
  semester: { a: 600, b: 180 },
  year: { a: 1200, b: 360 },
};
