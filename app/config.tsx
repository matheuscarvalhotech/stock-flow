import { useMemo, useState } from 'react';
import { View, Text, Switch, Pressable } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ArrowLeft, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, shadow } from '../src/theme';
import { Btn, Card, Field, Logo, Screen, SectionTitle, Segmented, Title } from '../src/components/ui';
import { useApp } from '../src/state';
import { analyze, countBy, DEFAULT_CUSTOM, DEFAULT_SETTINGS } from '../src/rules/abc';
import { ListKind } from '../src/types';

function Num({ label, value, onValid, decimal, hint }: { label: string; value: number; onValid: (n: number) => void; decimal?: boolean; hint?: string }) {
  const [t, setT] = useState(String(value));
  return (
    <View style={{ gap: 4 }}>
      <Field label={label} value={t} keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
        onChangeText={(x) => { const c = x.replace(',', '.').replace(decimal ? /[^0-9.]/g : /\D/g, ''); setT(c); const n = parseFloat(c); if (n > 0) onValid(n); }} />
      {hint ? <Text style={{ fontSize: 12, color: C.muted }}>{hint}</Text> : null}
    </View>
  );
}

const BASIS: { k: ListKind; label: string }[] = [{ k: 'std', label: 'Curva padrão' }, { k: 'cus', label: 'Curva personalizada' }];

export default function Config() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { ready, user, settings, setSettings, cfg, setCfg, products, plan, days, logout } = useApp();
  const [reset, setReset] = useState(0);
  const [ta, setTa] = useState(String(cfg.a));
  const [tb, setTb] = useState(String(cfg.b));
  const [saved, setSaved] = useState(false);
  const na = parseInt(ta, 10), nb = parseInt(tb, 10);
  const valid = na > 0 && nb > 0 && na > nb;
  const preview = useMemo(() => (valid ? countBy(analyze(products, days, { a: na, b: nb }, plan), 'cus') : null), [products, valid, na, nb, days, plan]);
  const f = settings.factors;

  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[{ backgroundColor: C.white, paddingTop: insets.top + 8, paddingBottom: 10, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, shadow]}>
        <Pressable onPress={goBack} hitSlop={8} accessibilityLabel="Voltar"
          style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={22} color={C.text} />
        </Pressable>
        <Logo width={96} />
        <View style={{ width: 44 }} />
      </View>
      <Screen top={false}>
        <Title Icon={Settings} title="Configurações" sub="Parâmetros que alimentam os cálculos do app." />

        <SectionTitle>Empresa</SectionTitle>
        <Card><Field label="Nome da empresa" value={settings.company} onChangeText={(t) => setSettings({ company: t })} /></Card>

        <SectionTitle>Reposição</SectionTitle>
        <Card style={{ gap: 14 }}>
          <Num label="Lead time do fornecedor (dias corridos)" value={settings.lead} onValid={(n) => setSettings({ lead: Math.round(n) })} hint="Tempo entre pedir e receber. Padrão: 5 dias." />
          <Num label="Dias que quero ficar sem repor" value={settings.cover} onValid={(n) => setSettings({ cover: Math.round(n) })} hint="A cobertura usada é o menor valor entre estes dias e a validade do produto." />
          <Num label="Janela para calcular o consumo (dias)" value={settings.window} onValid={(n) => setSettings({ window: Math.round(n) })} hint="Consumo diário = vendas na janela ÷ dias trabalhados na janela." />
          <Num label="Dias de funcionamento por semana" value={settings.weekdays} onValid={(n) => setSettings({ weekdays: Math.min(7, Math.max(1, Math.round(n))) })} hint="De 1 a 7. Usado para contar só os dias em que a loja trabalha." />
          <Num label="Margem de atenção acima do mínimo (%)" value={settings.attention} onValid={(n) => setSettings({ attention: Math.round(n) })} hint="Até esta margem acima do mínimo o produto aparece como Atenção." />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.text }}>Considerar a validade</Text>
              <Text style={{ fontSize: 12, color: C.muted }}>Limita a cobertura à validade do produto.</Text>
            </View>
            <Switch value={settings.useShelf} onValueChange={(v) => setSettings({ useShelf: v })} trackColor={{ true: C.orange, false: C.line }} />
          </View>
        </Card>

        <SectionTitle>Fator de segurança por classe</SectionTitle>
        <Card style={{ gap: 14 }}>
          <Text style={{ color: C.muted, fontSize: 13 }}>Valores iniciais. Serão substituídos pelos fatores encontrados na simulação de Monte Carlo.</Text>
          <View key={reset} style={{ flexDirection: 'row', gap: 10 }}>
            {(['A', 'B', 'C'] as const).map((k) => (
              <View key={k} style={{ flex: 1 }}><Num label={`Classe ${k}`} decimal value={f[k]} onValid={(n) => setSettings({ factors: { ...settings.factors, [k]: n } })} /></View>
            ))}
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: C.text }}>Curva que define a classe do fator</Text>
          <Segmented options={BASIS} value={settings.basis} onChange={(k) => setSettings({ basis: k })} />
          <Btn label="Restaurar fatores padrão" ghost onPress={() => { setSettings({ factors: DEFAULT_SETTINGS.factors }); setReset(reset + 1); }} />
        </Card>

        <SectionTitle>Curva personalizada</SectionTitle>
        <Card style={{ gap: 14 }}>
          <Text style={{ color: C.muted, fontSize: 13 }}>Limites em unidades vendidas no período analisado ({days} dias).</Text>
          <Field label="Classe A: acima de (unidades)" value={ta} onChangeText={(t) => { setTa(t.replace(/\D/g, '')); setSaved(false); }} keyboardType="number-pad" />
          <Field label="Classe B: a partir de (unidades)" value={tb} onChangeText={(t) => { setTb(t.replace(/\D/g, '')); setSaved(false); }} keyboardType="number-pad" />
          <Text style={{ color: C.muted, fontSize: 12 }}>Classe C: abaixo do mínimo da B. As faixas se encaixam, sem sobreposição ou lacunas.</Text>
          {valid && preview ? <Text style={{ fontWeight: '700', color: C.text }}>Prévia: A {preview.A}  •  B {preview.B}  •  C {preview.C}</Text>
            : <Text style={{ color: C.red, fontWeight: '600' }}>O limite da A precisa ser maior que o da B (e ambos maiores que zero).</Text>}
          <Btn label={saved ? 'Salvo ✓' : 'Salvar curva personalizada'} disabled={!valid} onPress={() => { setCfg({ a: na, b: nb }); setSaved(true); }} />
          <Btn label="Restaurar padrão" ghost onPress={() => { setTa(String(DEFAULT_CUSTOM.a)); setTb(String(DEFAULT_CUSTOM.b)); setSaved(false); }} />
        </Card>

        <SectionTitle>Como o app calcula</SectionTitle>
        <Card style={{ gap: 8 }}>
          <Text style={{ color: C.text }}>Consumo diário = vendas na janela ÷ dias trabalhados na janela</Text>
          <Text style={{ color: C.text }}>Estoque mínimo = consumo diário × lead time × fator</Text>
          <Text style={{ color: C.text }}>Reposição = cobertura × consumo diário − estoque</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>Cobertura = menor entre os dias sem repor e a validade. Se o estoque já cobre, a reposição é zero.</Text>
        </Card>
        <Btn label="Sair da conta" ghost onPress={() => { logout(); router.replace('/login'); }} />
        <View style={{ height: insets.bottom }} />
      </Screen>
    </View>
  );
}
