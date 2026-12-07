import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AbcCfg, ListEdit, ListKind, Orders, Plan, Product, Settings, User } from './types';
import { initDb, dbStats, rebuildDb, DbStats } from './db';
import { computeRuler, DEFAULT_SETTINGS, Ruler } from './rules/abc';
import { EMPTY_EDIT } from './rules/restock';

const K = { users: 'sf.users', session: 'sf.session', orders: 'sf.orders', min: 'sf.min', plan: 'sf.plan' };
const save = (k: string, v: unknown) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});

interface Ctx {
  ready: boolean; products: Product[]; user: User | null; cfg: AbcCfg; ruler: Ruler; orders: Orders; days: number;
  settings: Settings; plan: Plan; dbInfo: DbStats | null; rebuild: () => Promise<void>;
  setDays: (d: number) => void; setSettings: (p: Partial<Settings>) => void;
  setMin: (id: string, n: number) => void; clearMin: (id: string) => void;
  updateList: (k: ListKind, fn: (e: ListEdit) => ListEdit) => void;
  register: (name: string, username: string, pin: string) => string | null;
  login: (username: string, pin: string) => boolean; logout: () => void;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Orders>({ abc: EMPTY_EDIT });
  const [days, setDays] = useState(7);
  const [products, setProducts] = useState<Product[]>([]);
  const [dbInfo, setDbInfo] = useState<DbStats | null>(null);
  const ruler = useMemo(() => computeRuler(products), [products]);
  const cfg = useMemo<AbcCfg>(() => ({ a: ruler.a, b: ruler.b }), [ruler]);
  const [minOv, setMinOv] = useState<Record<string, number>>({});
  const [settings, setSettingsS] = useState<Settings>(DEFAULT_SETTINGS);
  const plan = useMemo<Plan>(() => ({ ...settings, minOv }), [settings, minOv]);

  useEffect(() => {
    (async () => {
      try {
        const [u, s, o, m, pl] = await Promise.all(Object.values(K).map((k) => AsyncStorage.getItem(k)));
        const us: User[] = u ? JSON.parse(u) : [];
        setUsers(us);
        if (s) setUser(us.find((x) => x.username === JSON.parse(s)) ?? null);
        if (o) { const x = JSON.parse(o); setOrders({ abc: x.abc ?? x.cus ?? EMPTY_EDIT }); }
        if (m) setMinOv(JSON.parse(m));
        if (pl) setSettingsS({ ...DEFAULT_SETTINGS, ...JSON.parse(pl) });
      } catch {}
      try { setProducts(await initDb()); setDbInfo(await dbStats()); } catch {}
      setReady(true);
    })();
  }, []);

  const value: Ctx = {
    ready, products, dbInfo, settings,
    rebuild: async () => { setProducts(await rebuildDb()); setDbInfo(await dbStats()); }, plan, user, cfg, ruler, orders, days, setDays,
    setSettings: (p) => setSettingsS((prev) => { const next = { ...prev, ...p }; save(K.plan, next); return next; }),
    setMin: (id, n) => setMinOv((prev) => { const next = { ...prev, [id]: n }; save(K.min, next); return next; }),
    clearMin: (id) => setMinOv((prev) => { const { [id]: _, ...rest } = prev; save(K.min, rest); return rest; }),
    updateList: (k, fn) => setOrders((prev) => { const next = { ...prev, [k]: fn(prev[k]) }; save(K.orders, next); return next; }),
    register: (name, username, pin) => {
      const u = username.trim().toLowerCase();
      if (users.some((x) => x.username === u)) return 'Este nome de usuário já está em uso.';
      const next = [...users, { name: name.trim(), username: u, pin }];
      setUsers(next); save(K.users, next);
      return null;
    },
    login: (username, pin) => {
      const f = users.find((x) => x.username === username.trim().toLowerCase() && x.pin === pin);
      if (!f) return false;
      setUser(f); save(K.session, f.username);
      return true;
    },
    logout: () => { setUser(null); AsyncStorage.removeItem(K.session).catch(() => {}); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
