import { Sora_800ExtraBold } from '@expo-google-fonts/sora/800ExtraBold';
import { useFonts } from '@expo-google-fonts/sora/useFonts';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Colors } from '@/constants/theme';
import { hydrateMastery } from '@/course/masteryStore';
import { hydrateProgress } from '@/data/progressStore';

SplashScreen.preventAutoHideAsync().catch(() => {
  /* already prevented */
});

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const [fontsLoaded, fontError] = useFonts({ Sora_800ExtraBold });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([hydrateProgress(), hydrateMastery()]);
      if (!cancelled) setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const ready = hydrated && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [ready]);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: Colors.bg }} />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="lesson/[id]"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="drill"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="profile"
          options={{
            headerShown: true,
            title: 'Profile',
            animation: 'slide_from_right',
            headerStyle: { backgroundColor: Colors.bg },
            headerTintColor: Colors.accent,
            headerTitleStyle: {
              fontWeight: '800',
              color: Colors.text,
            },
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="pretest"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="alphabet"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </>
  );
}
