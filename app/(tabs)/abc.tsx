import { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { BarChart3 } from 'lucide-react-native';
import { C } from '../../src/theme';
import { Btn, Card, Empty, PeriodPicker, ReplenRow, Screen, SectionTitle, Segmented, Title } from '../../src/components/ui';
import { useApp } from '../../src/state';
import { analyze } from '../../src/rules/abc';
import { EMPTY_EDIT, replenishList } from '../../src/rules/restock';
import { ListKind } from '../../src/types';

const TABS: { k: ListKind; label: string }[] = [{ k: 'std', label: 'Padrão' }, { k: 'cus', label: 'Personalizada' }];
const NAME = { std: 'Curva padrão', cus: 'Curva personalizada' };

export default function Abc() {
  const router = useRouter();
  const { cfg, days, setDays, products, plan } = useApp();
  const [tab, setTab] = useState<ListKind>('std');
  const rows = useMemo(() => analyze(products, days, cfg, plan), [products, days, cfg, plan]);
  const desc = tab === 'std'
    ? 'A: até 80% do valor vendido  •  B: até 95%  •  C: o restante'
    : `A: acima de ${cfg.a} un.  •  B: de ${cfg.b} a ${cfg.a} un.  •  C: abaixo de ${cfg.b} un.  (ajuste em Configurações)`;
  return (
    <Screen top={false}>
      <Title Icon={BarChart3} title="Curva ABC" sub="Classificação dos produtos por desempenho de vendas." />
      <Segmented options={TABS} value={tab} onChange={setTab} />
      <PeriodPicker days={days} onChange={setDays} />
      <Card><Text style={{ color: C.muted, fontSize: 13 }}>{desc}</Text></Card>
      {(['std', 'cus'] as const).map((k) => {
        const items = replenishList(rows, k, EMPTY_EDIT);
        return (
          <View key={k} style={{ gap: 12 }}>
            <SectionTitle>{`Repor — ${NAME[k]}`}</SectionTitle>
            {items.length === 0 ? <Empty text="Nenhum item para repor." /> : items.slice(0, 5).map((it) => <ReplenRow key={it.row.id} it={it} />)}
            {items.length > 5 ? <Text style={{ color: C.muted, textAlign: 'center' }}>+ {items.length - 5} itens na tela de reposição</Text> : null}
            <Btn label="Ir para pedido" ghost onPress={() => router.push({ pathname: '/reposicao', params: { list: k } })} />
          </View>
        );
      })}
      <View style={{ height: 70 }} />
    </Screen>
  );
}
