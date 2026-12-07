import { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { BarChart3 } from 'lucide-react-native';
import { C } from '../../src/theme';
import { Btn, Card, Chips, ClassBadge, Empty, PeriodPicker, ReplenRow, Screen, SectionTitle, Title } from '../../src/components/ui';
import { useApp } from '../../src/state';
import { analyze, countBy } from '../../src/rules/abc';
import { EMPTY_EDIT, replenishList } from '../../src/rules/restock';
import { AbcClass } from '../../src/types';

type F = 'all' | AbcClass;

export default function Abc() {
  const router = useRouter();
  const { cfg, ruler, days, setDays, products, plan } = useApp();
  const [filter, setFilter] = useState<F>('all');
  const rows = useMemo(() => analyze(products, days, cfg, plan), [products, days, cfg, plan]);
  const counts = countBy(rows);
  const options: { k: F; label: string }[] = [{ k: 'all', label: 'Todos' }, ...(['A', 'B', 'C'] as const).map((c) => ({ k: c as F, label: `Classe ${c} (${counts[c]})` }))];
  const shown = [...rows].sort((a, b) => b.weekly - a.weekly).filter((r) => filter === 'all' || r.abc === filter);
  const items = replenishList(rows, EMPTY_EDIT);
  return (
    <Screen top={false}>
      <Title Icon={BarChart3} title="Curva ABC" sub="Participação de cada produto nas vendas." />
      <PeriodPicker days={days} onChange={setDays} />
      <Card style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontWeight: '700' }}>A: {cfg.a.toFixed(1).replace('.', ',')}+ un/sem  •  B: {cfg.b.toFixed(1).replace('.', ',')}+ un/sem  •  C: abaixo</Text>
        <Text style={{ color: C.muted, fontSize: 12 }}>Média semanal de vendas de cada produto. A régua acompanha o crescimento das vendas da loja ({ruler.index >= 1 ? '+' : ''}{((ruler.index - 1) * 100).toFixed(1).replace('.', ',')}% sobre a calibração).</Text>
      </Card>
      <Chips options={options} value={filter} onChange={setFilter} />
      {shown.length === 0 ? <Empty text="Nenhum produto nesta classe." /> : shown.map((r) => (
        <Card key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <ClassBadge cls={r.abc} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: C.text }} numberOfLines={1}>{r.name}</Text>
            <Text style={{ fontSize: 12, color: C.muted }}>{r.category}  •  Vendas {r.sold} un.</Text>
          </View>
          <Text style={{ fontWeight: '800', color: C.orange, fontSize: 16 }}>{r.weekly.toFixed(1).replace('.', ',')}<Text style={{ fontSize: 11, color: C.muted, fontWeight: '600' }}> un/sem</Text></Text>
        </Card>
      ))}
      <SectionTitle>Repor — Curva ABC</SectionTitle>
      {items.length === 0 ? <Empty text="Nenhum item para repor." /> : items.slice(0, 5).map((it) => <ReplenRow key={it.row.id} it={it} />)}
      {items.length > 5 ? <Text style={{ color: C.muted, textAlign: 'center' }}>+ {items.length - 5} itens na tela de reposição</Text> : null}
      <Btn label="Ir para pedido" ghost onPress={() => router.push('/reposicao')} />
      <View style={{ height: 70 }} />
    </Screen>
  );
}
