import { UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Text, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { C } from '../src/theme';
import { Btn, Field, Logo, Screen, Title } from '../src/components/ui';
import { useApp } from '../src/state';

export default function Cadastro() {
  const router = useRouter();
  const { register } = useApp();
  const [name, setName] = useState('');
  const [u, setU] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (!name.trim() || !u.trim() || !pin || !pin2) return setErr('Preencha todos os campos.');
    if (pin.length < 4) return setErr('A senha precisa ter pelo menos 4 números.');
    if (pin !== pin2) return setErr('As senhas não conferem.');
    const e = register(name, u, pin);
    if (e) return setErr(e);
    Alert.alert('Cadastro concluído', 'Agora é só entrar com seu usuário e senha.', [{ text: 'OK', onPress: () => router.replace('/login') }]);
  };
  return (
    <Screen>
      <Logo width={110} />
      <Title Icon={UserPlus} title="Novo funcionário" sub="Crie seu acesso ao StockFlow." />
      <Field label="Nome" value={name} onChangeText={setName} placeholder="Seu nome" />
      <Field label="Nome de usuário" value={u} onChangeText={setU} autoCapitalize="none" placeholder="seu.usuario" />
      <Field label="Senha (somente números)" value={pin} onChangeText={(t) => setPin(t.replace(/\D/g, ''))} keyboardType="number-pad" secure />
      <Field label="Confirmar senha" value={pin2} onChangeText={(t) => setPin2(t.replace(/\D/g, ''))} keyboardType="number-pad" secure />
      {err ? <Text style={{ color: C.red, fontWeight: '600' }}>{err}</Text> : null}
      <Btn label="Cadastrar" onPress={submit} />
      <Pressable onPress={() => router.replace('/login')} style={{ alignItems: 'center', padding: 8 }}>
        <Text style={{ color: C.orange, fontWeight: '700' }}>Voltar ao login</Text>
      </Pressable>
    </Screen>
  );
}
