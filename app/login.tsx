import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { C } from '../src/theme';
import { Btn, Field, Logo, Screen } from '../src/components/ui';
import { useApp } from '../src/state';

export default function Login() {
  const router = useRouter();
  const { login } = useApp();
  const [u, setU] = useState('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const enter = () => {
    if (!u.trim() || !pin) return setErr('Informe usuário e senha.');
    if (login(u, pin)) router.replace('/');
    else setErr('Usuário ou senha inválidos.');
  };
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 40, marginBottom: 20 }}>
        <Logo width={150} />
        <Text style={{ color: C.muted }}>Estoque, Curva ABC e reposição</Text>
      </View>
      <Field label="Usuário" value={u} onChangeText={setU} autoCapitalize="none" placeholder="seu.usuario" />
      <Field label="Senha (somente números)" value={pin} onChangeText={(t) => setPin(t.replace(/\D/g, ''))} keyboardType="number-pad" secure placeholder="••••" />
      {err ? <Text style={{ color: C.red, fontWeight: '600' }}>{err}</Text> : null}
      <Btn label="Entrar" onPress={enter} />
      <Pressable onPress={() => router.push('/cadastro')} style={{ alignItems: 'center', padding: 8 }}>
        <Text style={{ color: C.orange, fontWeight: '700' }}>Cadastrar novo funcionário</Text>
      </Pressable>
    </Screen>
  );
}
