import { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart3, Settings, Package, AlertTriangle, ShoppingCart, ChevronRight } from 'lucide-react-native';
import { C, shadow } from '../../src/theme';
import { Card, Donut, Logo, PeriodPicker, Segmented, Title } from '../../src/components/ui';
import { COMPANY, useApp } from '../../src/state';
import { analyze, countBy } from '../../src/rules/abc';
import { stockStatus } from '../../src/rules/restock';
import { ListKind } from '../../src/types';

const TABS: { k: ListKind; label: string }[] = [{ k: 'std', label: 'Padrão' }, { k: 'cus', label: 'Personalizada' }];

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, cfg, products, plan, days, setDays } = useApp();
  const [tab, setTab] = useState<ListKind>('std');
  const rows = useMemo(() => analyze(products, days, cfg, plan), [products, days, cfg, plan]);
  const critical = rows.filter((r) => stockStatus(r) === 'critico').length;
  const need = rows.filter((r) => r.needs).length;
  const h = new Date().getHours();
  const hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const date = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const go = (path: string, filter?: string) => router.push({ pathname: path as any, params: filter ? { filter, t: String(Date.now()) } : {} });
  const kpis = [
    { label: 'Total de produtos', hint: 'Ver todo o estoque', value: rows.length, Icon: Package, bg: C.orangeSoft, fg: C.orange, onPress: () => go('/estoque', 'all') },
    { label: 'Estoque crítico', hint: 'Ver produtos críticos', value: critical, Icon: AlertTriangle, bg: '#FDEEEE', fg: C.red, onPress: () => go('/estoque', 'crit') },
    { label: 'Para reposição', hint: 'Ir para a reposição', value: need, Icon: ShoppingCart, bg: C.orangeSoft, fg: C.orange, onPress: () => go('/reposicao') },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[{ backgroundColor: C.white, paddingTop: insets.top + 8, paddingBottom: 10, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, shadow]}>
        <Logo width={96} />
        <Pressable onPress={() => router.push('/config')} hitSlop={8} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Settings size={22} color={C.text} />
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 18 }}>
        <Title title={`${hi}, ${user?.name.split(' ')[0]}!`} sub={`${date}\nEmpresa: ${COMPANY}`} />
        {kpis.map(({ label, hint, value, Icon, bg, fg, onPress }) => (
          <Pressable key={label} onPress={onPress}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 20 }}>
              <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon size={26} color={fg} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{label}</Text>
                <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{hint}</Text>
              </View>
              <Text style={{ fontSize: 34, fontWeight: '800', color: fg }}>{value}</Text>
              <ChevronRight size={20} color={C.muted} />
            </Card>
          </Pressable>
        ))}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><BarChart3 size={20} color={C.orange} /><Text style={{ fontSize: 18, fontWeight: '700', color: C.text }}>Distribuição da Curva ABC</Text></View>
        <Segmented options={TABS} value={tab} onChange={setTab} />
        <PeriodPicker days={days} onChange={setDays} />
        <Card style={{ gap: 12 }}>
          <Donut counts={countBy(rows, tab)} />
          <Text style={{ fontSize: 12, color: C.muted }}>{tab === 'std' ? 'Curva padrão: pelo valor vendido (unidades × preço).' : 'Curva personalizada: pelas unidades vendidas, com os limites definidos em Configurações.'}</Text>
        </Card>
        <View style={{ height: 70 }} />
      </ScrollView>
    </View>
  );
}
