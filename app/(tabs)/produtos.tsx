import { useMemo, useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import { Search } from 'lucide-react-native';
import { C } from '../../src/theme';
import { Chips, Empty, ProductRow, Screen, StatusPill, Title } from '../../src/components/ui';
import { PRODUCTS } from '../../src/data/products';
import { useApp } from '../../src/state';
import { classifyAll } from '../../src/rules/abc';
import { stockStatus } from '../../src/rules/restock';
import { AbcClass } from '../../src/types';

type F = 'all' | AbcClass;
const FILTERS: { k: F; label: string }[] = [{ k: 'all', label: 'Todos' }, { k: 'A', label: 'Classe A' }, { k: 'B', label: 'Classe B' }, { k: 'C', label: 'Classe C' }];

export default function Produtos() {
  const { cfg } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<F>('all');
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return classifyAll(PRODUCTS, 'month', cfg).filter((p) =>
      (filter === 'all' || p.cls === filter) &&
      (!t || p.name.toLowerCase().includes(t) || p.code.includes(t) || p.ean.includes(t)));
  }, [q, filter, cfg]);

  return (
    <Screen>
      <Title title="Produtos" sub={`${PRODUCTS.length} itens cadastrados`} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line }}>
        <Search size={18} color={C.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar por nome, código ou EAN" placeholderTextColor={C.muted}
          style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: C.text }} />
      </View>
      <Chips options={FILTERS} value={filter} onChange={setFilter} />
      {shown.length === 0 ? <Empty text="Nenhum produto encontrado. Tente outro nome, código ou EAN." /> :
        shown.map((p) => (
          <ProductRow key={p.id} p={p}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 13, color: C.muted }}>{p.category}  •  Estoque <Text style={{ color: C.text, fontWeight: '700' }}>{p.stock}</Text></Text>
              <StatusPill status={stockStatus(p)} />
            </View>
          </ProductRow>
        ))}
      <View style={{ height: 70 }} />
    </Screen>
  );
}
