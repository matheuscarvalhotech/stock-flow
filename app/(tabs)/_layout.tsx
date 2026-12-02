import { Redirect, Tabs } from 'expo-router';
import { Home, BarChart3, PackagePlus, Boxes } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, shadow } from '../../src/theme';
import { useApp } from '../../src/state';
import { AppHeader } from '../../src/components/ui';

export default function TabsLayout() {
  const i = useSafeAreaInsets();
  const { ready, user } = useApp();
  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;
  const icon = (Icon: typeof Home) => ({ color, focused }: { color: any; focused: boolean }) => (
    <Icon size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
  );
  return (
    <Tabs screenOptions={{
      headerShown: true, header: () => <AppHeader />,
      tabBarActiveTintColor: C.orange, tabBarInactiveTintColor: C.muted,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
      tabBarStyle: { backgroundColor: C.white, borderTopWidth: 0, height: 60 + i.bottom, paddingTop: 8, paddingBottom: i.bottom,
        borderTopLeftRadius: 24, borderTopRightRadius: 24, position: 'absolute', ...shadow, shadowOpacity: 0.1 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(Home) }} />
      <Tabs.Screen name="abc" options={{ title: 'Curva ABC', tabBarIcon: icon(BarChart3) }} />
      <Tabs.Screen name="reposicao" options={{ title: 'Reposição', tabBarIcon: icon(PackagePlus) }} />
      <Tabs.Screen name="estoque" options={{ title: 'Estoque', tabBarIcon: icon(Boxes) }} />
    </Tabs>
  );
}
