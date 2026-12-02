import React from 'react';
import { View, Text, Pressable, ScrollView, TextInput, TextInputProps, Image, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Eye, EyeOff, Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, CLASS_COLOR, shadow } from '../theme';
import { AbcClass, Item, Row, Status } from '../types';
import { STATUS_LABEL } from '../rules/restock';

// top=false nas telas com cabeçalho fixo (o cabeçalho já respeita a área segura)
export function Screen({ children, top = true }: { children: React.ReactNode; top?: boolean }) {
  const i = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: (top ? i.top : 0) + 16, paddingHorizontal: 20, paddingBottom: 32, gap: 18 }}>
      {children}
    </ScrollView>
  );
}

type IconT = React.ComponentType<{ size?: number; color?: string }>;
export const Title = ({ title, sub, right, Icon }: { title: string; sub?: string; right?: React.ReactNode; Icon?: IconT }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {Icon ? <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: C.orangeSoft, alignItems: 'center', justifyContent: 'center' }}><Icon size={22} color={C.orange} /></View> : null}
        <Text style={{ fontSize: 26, fontWeight: '800', color: C.text, flexShrink: 1 }}>{title}</Text>
      </View>
      {sub ? <Text style={{ fontSize: 14, color: C.muted, marginTop: 2 }}>{sub}</Text> : null}
    </View>
    {right}
  </View>
);

export const Card = ({ children, style }: { children: React.ReactNode; style?: object }) => (
  <View style={[{ backgroundColor: C.white, borderRadius: 20, padding: 16 }, shadow, style]}>{children}</View>
);

export const SectionTitle = ({ children, action, onAction }: { children: string; action?: string; onAction?: () => void }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
    <Text style={{ fontSize: 18, fontWeight: '700', color: C.text }}>{children}</Text>
    {action ? <Pressable onPress={onAction} hitSlop={10}><Text style={{ color: C.orange, fontWeight: '700' }}>{action}</Text></Pressable> : null}
  </View>
);

export function Segmented<T extends string>({ options, value, onChange }: { options: { k: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.line, borderRadius: 14, padding: 4 }}>
      {options.map((o) => {
        const on = o.k === value;
        return (
          <Pressable key={o.k} onPress={() => onChange(o.k)}
            style={{ flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center', backgroundColor: on ? C.white : 'transparent', ...(on ? shadow : {}) }}>
            <Text style={{ fontWeight: '700', fontSize: 13, color: on ? C.orange : C.muted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips<T extends string>({ options, value, onChange }: { options: { k: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ flexGrow: 0 }}>
      {options.map((o) => {
        const on = o.k === value;
        return (
          <Pressable key={o.k} onPress={() => onChange(o.k)}
            style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: on ? C.orangeSoft : C.white, borderWidth: 1, borderColor: on ? C.orange : C.line }}>
            <Text style={{ fontWeight: '700', fontSize: 13, color: on ? '#9A5B00' : C.muted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export const ClassBadge = ({ cls }: { cls: AbcClass }) => (
  <View style={{ width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: CLASS_COLOR[cls] }}>
    <Text style={{ fontWeight: '800', color: cls === 'A' ? C.white : cls === 'B' ? '#7A5B00' : '#4B5563' }}>{cls}</Text>
  </View>
);

const ST = { critico: { bg: '#FDEEEE', fg: C.red }, atencao: { bg: C.orangeSoft, fg: '#B76E00' }, normal: { bg: '#E6F6EF', fg: C.green } };
export const StatusPill = ({ status }: { status: Status }) => (
  <View style={{ backgroundColor: ST[status].bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
    <Text style={{ color: ST[status].fg, fontWeight: '700', fontSize: 12 }}>{STATUS_LABEL[status]}</Text>
  </View>
);

export function ProductRow({ p, cls, children, highlight }: { p: Row; cls: AbcClass; children?: React.ReactNode; highlight?: boolean }) {
  return (
    <Card style={highlight ? { backgroundColor: '#FFF7F7', borderLeftWidth: 4, borderLeftColor: C.red } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <ClassBadge cls={cls} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: C.text }} numberOfLines={1}>{p.name}</Text>
          <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }} numberOfLines={1}>Cód. {p.code}  •  EAN {p.ean}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>{p.sold}</Text>
          <Text style={{ fontSize: 11, color: C.muted }}>vendidos</Text>
        </View>
      </View>
      {children ? <View style={{ marginTop: 12 }}>{children}</View> : null}
    </Card>
  );
}

export const Empty = ({ text }: { text: string }) => (
  <View style={{ alignItems: 'center', padding: 32 }}><Text style={{ color: C.muted, textAlign: 'center' }}>{text}</Text></View>
);

export function Btn({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={{ backgroundColor: ghost ? C.white : C.orange, borderWidth: ghost ? 1 : 0, borderColor: C.line, borderRadius: 16, paddingVertical: 15, alignItems: 'center', opacity: disabled ? 0.5 : 1 }}>
      <Text style={{ color: ghost ? C.text : C.white, fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, secure, ...rest }: { label: string; secure?: boolean } & TextInputProps) {
  const [hide, setHide] = React.useState(!!secure);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: C.text }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 }}>
        <TextInput {...rest} secureTextEntry={hide} placeholderTextColor={C.muted} style={{ flex: 1, paddingVertical: 14, fontSize: 15, color: C.text }} />
        {secure ? <Pressable onPress={() => setHide(!hide)} hitSlop={10}>{hide ? <Eye size={20} color={C.muted} /> : <EyeOff size={20} color={C.muted} />}</Pressable> : null}
      </View>
    </View>
  );
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(32,41,54,0.45)' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' }}>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const OPTS = [{ k: '7', label: '7 dias' }, { k: '30', label: '30 dias' }, { k: '90', label: '90 dias' }, { k: '180', label: '180 dias' }, { k: 'c', label: 'Personalizado' }];
export function PeriodPicker({ days, onChange }: { days: number; onChange: (d: number) => void }) {
  const [custom, setCustom] = React.useState(![7, 30, 90, 180].includes(days));
  return (
    <View style={{ gap: 10 }}>
      <Chips options={OPTS} value={custom ? 'c' : String(days)} onChange={(k) => { if (k === 'c') setCustom(true); else { setCustom(false); onChange(Number(k)); } }} />
      {custom ? (
        <TextInput keyboardType="number-pad" defaultValue={String(days)} placeholder="Quantidade de dias" placeholderTextColor={C.muted}
          onChangeText={(t) => { const v = parseInt(t.replace(/\D/g, ''), 10); if (v >= 1 && v <= 720) onChange(v); }}
          style={{ backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, fontSize: 15, color: C.text }} />
      ) : null}
      <Text style={{ fontSize: 13, color: C.muted }}>Análise dos últimos {days} dias</Text>
    </View>
  );
}

export function Donut({ counts }: { counts: Record<AbcClass, number> }) {
  const total = counts.A + counts.B + counts.C || 1;
  const r = 48, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
      <Svg width={130} height={130} viewBox="0 0 130 130">
        <Circle cx={65} cy={65} r={r} stroke={C.line} strokeWidth={18} fill="none" />
        {(['A', 'B', 'C'] as const).map((k) => {
          const len = (counts[k] / total) * c;
          const el = <Circle key={k} cx={65} cy={65} r={r} stroke={CLASS_COLOR[k]} strokeWidth={18} fill="none" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} rotation={-90} origin="65,65" />;
          off += len;
          return el;
        })}
      </Svg>
      <View style={{ gap: 10 }}>
        {(['A', 'B', 'C'] as const).map((k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: CLASS_COLOR[k] }} />
            <Text style={{ fontWeight: '700', color: C.text }}>Classe {k}</Text>
            <Text style={{ color: C.muted }}>{counts[k]} • {Math.round((counts[k] / total) * 100)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export const ReplenRow = ({ it }: { it: Item }) => (
  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
    <ClassBadge cls={it.cls} />
    <View style={{ flex: 1 }}>
      <Text style={{ fontWeight: '700', color: C.text }} numberOfLines={1}>{it.row.name}</Text>
      <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Cód. {it.row.code}  •  Vendas {it.row.sold}</Text>
      <Text style={{ fontSize: 12, color: C.muted }}>Estoque {it.row.stock}  •  Mín. {it.row.minStock}  •  Sugerido <Text style={{ color: C.orange, fontWeight: '800' }}>{it.qty}</Text></Text>
    </View>
  </Card>
);

// Espaço da logo do app: substitua o arquivo assets/logo.png pela logo oficial
export const Logo = ({ width = 120 }: { width?: number }) => (
  <View style={{ width, height: Math.round((width * 232) / 434), maxWidth: '100%' }}>
    <Image source={require('../../assets/logo.png')} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
  </View>
);

// Cabeçalho fixo de todas as abas: logo à esquerda e botão de configurações à direita
export function AppHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[{ backgroundColor: C.white, paddingTop: insets.top + 8, paddingBottom: 10, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, shadow]}>
      <Logo width={96} />
      <Pressable onPress={() => router.push('/config')} hitSlop={8} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Settings size={22} color={C.text} />
      </Pressable>
    </View>
  );
}
