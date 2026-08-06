import { Tabs } from 'expo-router';

import { AppChrome } from '@/components/AppChrome';
import { Colors } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        header: () => <AppChrome />,
        headerShown: true,
        tabBarStyle: { display: 'none' },
        sceneStyle: { backgroundColor: Colors.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Learn' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice' }} />
      <Tabs.Screen name="speak" options={{ title: 'Speak' }} />
      <Tabs.Screen name="tutor" options={{ title: 'Tutor' }} />
    </Tabs>
  );
}
