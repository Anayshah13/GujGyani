import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { Colors } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <NativeTabs
      backBehavior="history"
      backgroundColor={Colors.card}
      indicatorColor={Colors.accentSoft}
      iconColor={{ default: Colors.muted, selected: Colors.accent }}
      labelStyle={{
        default: { color: Colors.muted, fontSize: 11, fontWeight: '600' },
        selected: { color: Colors.accent, fontSize: 11, fontWeight: '700' },
      }}
      tintColor={Colors.accent}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book', selected: 'book.fill' }}
          md={{ default: 'menu_book', selected: 'menu_book' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="practice">
        <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'dumbbell', selected: 'dumbbell.fill' }}
          md={{ default: 'fitness_center', selected: 'fitness_center' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="speak">
        <NativeTabs.Trigger.Label>Speak</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'mic', selected: 'mic.fill' }}
          md={{ default: 'mic', selected: 'mic' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="tutor">
        <NativeTabs.Trigger.Label>Tutor</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bubble.left.and.bubble.right', selected: 'bubble.left.and.bubble.right.fill' }}
          md={{ default: 'chat', selected: 'chat' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
