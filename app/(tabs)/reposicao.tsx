import { PackagePlus } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Minus, Plus, RotateCcw, Trash2, Search } from 'lucide-react-native';
import { C } from '../../src/theme';
import { Btn, Card, ClassBadge, Empty, ProductRow, Screen, Segmented, Sheet, Title } from '../../src/components/ui';
import { useApp } from '../../src/state';
import { analyze } from '../../src/rules/abc';
import { EMPTY_EDIT, replenishList } from '../../src/rules/restock';
import { ListKind } from '../../src/types';

const TABS: { k: ListKind; label: string }[] = [{ k: 'std', label: 'Curva padrão' }, { k: 'cus', label: 'Curva personalizada' }];

export default function Reposicao() {
  const params = useLocalSearchParams<{ list?: string }>();
  const { cfg, days, orders, updateList, products, plan } = useApp();
  const [kind, setKind] = useState<ListKind>(params.list === 'cus' ? 'cus' : 'std');
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState('');
  useEffect(() => { if (params.list === 'cus' || params.list === 'std') setKind(params.list); }, [params.list]);

  const rows = useMemo(() => analyze(products, days, cfg, plan), [products, days, cfg, plan]);
  const edit = orders[kind];
  const items = replenishList(rows, kind, edit);
  const total = items.reduce((s, i) => s + i.qty, 0);
  const setQty = (id: string, n: number) => updateList(kind, (e) => ({ ...e, qty: { ...e.qty, [id]: Math.max(1, n) } }));
  const remove = (id: string) => updateList(kind, (e) => ({ ...e, removed: [...e.removed, id], extra: e.extra.filter((x) => x !== id) }));
  const restoreQty = (id: string) => updateList(kind, (e) => { const { [id]: _, ...rest } = e.qty; return { ...e, qty: rest }; });
  const add = (id: string) => { updateList(kind, (e) => ({ ...e, removed: e.removed.filter((x) => x !== id), extra: e.extra.includes(id) ? e.extra : [...e.extra, id] })); setAdding(false); setQ(''); };
  const inList = new Set(items.map((i) => i.row.id));
  const t = q.trim().toLowerCase();
  const candidates = rows.filter((r) => !inList.has(r.id) && (!t || r.name.toLowerCase().includes(t) || r.code.includes(t) || r.ean.includes(t))).slice(0, 12);
  const btn = { width: 40, height: 40, borderRadius: 12, backgroundColor: C.line, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <Screen>
      <Title Icon={PackagePlus} title="Reposição" sub={`Análise dos últimos ${days} dias`} />
      <Segmented options={TABS} value={kind} onChange={setKind} />
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.muted }}>Itens selecionados <Text style={{ color: C.text, fontWeight: '800' }}>{items.length}</Text></Text>
        <Text style={{ color: C.muted }}>Unidades <Text style={{ color: C.orange, fontWeight: '800' }}>{total}</Text></Text>
      </Card>
      {items.length === 0 ? <Empty text="Nenhum item na lista. Adicione produtos manualmente ou restaure a lista original." /> :
        items.map((it) => (
          <ProductRow key={it.row.id} p={it.row} cls={it.cls}>
            <Text style={{ fontSize: 13, color: C.muted, marginBottom: 10 }}>{it.row.category}  •  Estoque <Text style={{ color: C.text, fontWeight: '700' }}>{it.row.stock}</Text>  •  Mín. <Text style={{ color: C.text, fontWeight: '700' }}>{it.row.minStock}</Text>  •  Sugerido <Text style={{ color: C.text, fontWeight: '700' }}>{it.row.sug}</Text></Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Pressable style={btn} onPress={() => setQty(it.row.id, it.qty - 1)}><Minus size={18} color={C.text} /></Pressable>
              <TextInput value={String(it.qty)} keyboardType="number-pad" onChangeText={(v) => setQty(it.row.id, parseInt(v.replace(/\D/g, ''), 10) || 1)}
                style={{ width: 70, textAlign: 'center', fontSize: 18, fontWeight: '800', color: C.orange, backgroundColor: C.orangeSoft, borderRadius: 12, height: 40 }} />
              <Pressable style={btn} onPress={() => setQty(it.row.id, it.qty + 1)}><Plus size={18} color={C.text} /></Pressable>
              <View style={{ flex: 1 }} />
              <Pressable style={btn} onPress={() => restoreQty(it.row.id)}><RotateCcw size={18} color={C.muted} /></Pressable>
              <Pressable style={[btn, { backgroundColor: '#FDEEEE' }]} onPress={() => remove(it.row.id)}><Trash2 size={18} color={C.red} /></Pressable>
            </View>
          </ProductRow>
        ))}
      <Btn label="Adicionar produto" onPress={() => setAdding(true)} />
      <Btn label="Restaurar lista original" ghost onPress={() => updateList(kind, () => EMPTY_EDIT)} />

      <Sheet visible={adding} onClose={() => setAdding(false)}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: C.text }}>Adicionar produto</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line }}>
          <Search size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Nome, código ou EAN" placeholderTextColor={C.muted} style={{ flex: 1, paddingVertical: 13, color: C.text }} />
        </View>
        {candidates.length === 0 ? <Empty text="Nenhum produto encontrado." /> : candidates.map((r) => (
          <Pressable key={r.id} onPress={() => add(r.id)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <ClassBadge cls={r[kind]} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: C.text }} numberOfLines={1}>{r.name}</Text>
                <Text style={{ fontSize: 12, color: C.muted }}>Cód. {r.code}  •  Estoque {r.stock}</Text>
              </View>
              <Plus size={20} color={C.orange} />
            </Card>
          </Pressable>
        ))}
      </Sheet>
      <View style={{ height: 70 }} />
    </Screen>
  );
}
