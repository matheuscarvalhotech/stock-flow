import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Boxes, Search, Pencil } from 'lucide-react-native';
import { C } from '../../src/theme';
import { Btn, Card, Chips, Empty, Screen, Sheet, StatusPill, Title } from '../../src/components/ui';
import { useApp } from '../../src/state';
import { analyze } from '../../src/rules/abc';
import { Row } from '../../src/types';

const SIT = [{ k: 'all', label: 'Todos' }, { k: 'crit', label: 'Estoque crítico' }, { k: 'zero', label: 'Sem estoque' }, { k: 'min', label: 'Abaixo do mínimo' }];
const f1 = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');

export default function Estoque() {
  const params = useLocalSearchParams<{ filter?: string; t?: string }>();
  const { products, plan, cfg, days, setMin, clearMin, updateList } = useApp();
  const [q, setQ] = useState('');
  const [sit, setSit] = useState('all');
  const [selId, setSelId] = useState<string | null>(null);
  const [minV, setMinV] = useState('');
  const [qty, setQty] = useState('1');
  const [msg, setMsg] = useState('');
  useEffect(() => { if (params.filter) { setSit(params.filter); setQ(''); } }, [params.filter, params.t]);

  const rows = useMemo(() => analyze(products, days, cfg, plan), [products, days, cfg, plan]);
  const sel: Row | undefined = rows.find((r) => r.id === selId);
  const t = q.trim().toLowerCase();
  const shown = rows.filter((r) =>
    (!t || r.name.toLowerCase().includes(t) || r.code.includes(t) || r.ean.includes(t)) &&
    (sit === 'all' || (sit === 'crit' && r.status === 'critico') || (sit === 'zero' && r.stock === 0) || (sit === 'min' && r.stock < r.minStock)));

  const open = (r: Row) => { setSelId(r.id); setMinV(String(r.minStock)); setQty(String(Math.max(1, r.sug))); setMsg(''); };
  const saveMin = () => { if (!sel) return; const n = parseInt(minV, 10); if (!(n >= 0)) return; setMin(sel.id, n); setMsg('Estoque mínimo salvo ✓'); };
  const auto = () => { if (!sel) return; clearMin(sel.id); setMinV(String(sel.minCalc)); setMsg('Voltou ao cálculo automático ✓'); };
  const addCustom = () => {
    if (!sel) return;
    const id = sel.id, n = Math.max(1, parseInt(qty, 10) || 1);
    updateList('abc', (e) => ({ ...e, removed: e.removed.filter((x) => x !== id), extra: e.extra.includes(id) ? e.extra : [...e.extra, id], qty: { ...e.qty, [id]: n } }));
    setMsg('Adicionado à lista de reposição ✓');
  };
  const input = { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, fontSize: 16, color: C.text } as const;

  return (
    <Screen top={false}>
      <Title Icon={Boxes} title="Estoque" sub={`${shown.length} de ${rows.length} produtos`} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line }}>
        <Search size={18} color={C.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar por nome, código ou EAN" placeholderTextColor={C.muted} style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: C.text }} />
      </View>
      <Chips options={SIT} value={sit} onChange={setSit} />
      {shown.length === 0 ? <Empty text="Nenhum produto encontrado." /> : shown.map((r) => (
        <Card key={r.id} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', fontSize: 15, color: C.text }} numberOfLines={1}>{r.name}</Text>
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Cód. {r.code}  •  EAN {r.ean}</Text>
            </View>
            <StatusPill status={r.status} />
          </View>
          <Text style={{ fontSize: 13, color: C.muted }}>Estoque <Text style={{ color: C.text, fontWeight: '800' }}>{r.stock}</Text>  •  Mínimo <Text style={{ color: C.text, fontWeight: '800' }}>{r.minStock}</Text></Text>
          <Pressable onPress={() => open(r)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.orangeSoft, borderRadius: 12, paddingVertical: 11 }}>
            <Pencil size={16} color={C.orange} /><Text style={{ color: '#9A5B00', fontWeight: '800' }}>Editar</Text>
          </Pressable>
        </Card>
      ))}

      <Sheet visible={!!sel} onClose={() => setSelId(null)}>
        {sel ? (
          <>
            <Text style={{ fontSize: 20, fontWeight: '800', color: C.text }}>{sel.name}</Text>
            <Card style={{ gap: 4 }}>
              <Text style={{ color: C.muted, fontSize: 13 }}>Consumo diário: <Text style={{ color: C.text, fontWeight: '700' }}>{f1(sel.consumo)} un.</Text>  •  Validade: <Text style={{ color: C.text, fontWeight: '700' }}>{sel.shelf} dias</Text></Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>Desvio padrão diário: <Text style={{ color: C.text, fontWeight: '700' }}>{f1(sel.sigma)} un.</Text>  •  Vendas na janela: <Text style={{ color: C.text, fontWeight: '700' }}>{f1(sel.consumo * plan.window)} un.</Text></Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>Mínimo calculado: <Text style={{ color: C.text, fontWeight: '700' }}>{sel.minCalc}</Text> ({f1(sel.consumo)} × {plan.lead} dias × {sel.factor})</Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>Reposição sugerida: <Text style={{ color: C.orange, fontWeight: '800' }}>{sel.sug} un.</Text> ({sel.cover} dias de cobertura × {f1(sel.consumo)} − {sel.stock})</Text>
            </Card>
            <Text style={{ fontWeight: '700', color: C.text }}>Estoque mínimo</Text>
            <TextInput value={minV} onChangeText={(v) => { setMinV(v.replace(/\D/g, '')); setMsg(''); }} keyboardType="number-pad" style={input} />
            <Btn label="Salvar estoque mínimo" onPress={saveMin} />
            {plan.minOv[sel.id] !== undefined ? <Btn label="Usar cálculo automático" ghost onPress={auto} /> : null}
            <Text style={{ fontWeight: '700', color: C.text, marginTop: 6 }}>Quantidade para a lista de reposição</Text>
            <TextInput value={qty} onChangeText={(v) => { setQty(v.replace(/\D/g, '')); setMsg(''); }} keyboardType="number-pad" style={input} />
            <Btn label="Enviar para a lista de reposição" ghost onPress={addCustom} />
            {msg ? <Text style={{ color: C.green, fontWeight: '700', textAlign: 'center' }}>{msg}</Text> : null}
          </>
        ) : null}
      </Sheet>
      <View style={{ height: 70 }} />
    </Screen>
  );
}
