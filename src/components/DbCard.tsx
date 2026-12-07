import { useState } from 'react';
import { Text } from 'react-native';
import { C } from '../theme';
import { Btn, Card } from './ui';
import { useApp } from '../state';

const fmt = (d?: string) => (d ? d.split('-').reverse().join('/') : '—');

export function DbCard() {
  const { dbInfo, rebuild } = useApp();
  const [busy, setBusy] = useState(false);
  return (
    <Card style={{ gap: 8 }}>
      <Text style={{ color: C.muted, fontSize: 13 }}>Banco SQLite no próprio aparelho, com vendas diárias de demonstração (últimos 180 dias).</Text>
      <Text style={{ color: C.text }}>Produtos: <Text style={{ fontWeight: '800' }}>{dbInfo?.products ?? 0}</Text></Text>
      <Text style={{ color: C.text }}>Registros de venda: <Text style={{ fontWeight: '800' }}>{dbInfo?.rows ?? 0}</Text></Text>
      <Text style={{ color: C.text }}>Período: <Text style={{ fontWeight: '800' }}>{fmt(dbInfo?.from)} a {fmt(dbInfo?.to)}</Text></Text>
      <Text style={{ color: C.text }}>Unidades vendidas no período: <Text style={{ fontWeight: '800' }}>{dbInfo?.units ?? 0}</Text></Text>
      <Btn label={busy ? 'Recriando…' : 'Recriar histórico de vendas'} ghost disabled={busy} onPress={async () => { setBusy(true); await rebuild(); setBusy(false); }} />
    </Card>
  );
}
