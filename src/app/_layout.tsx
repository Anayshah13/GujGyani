import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular';
import { Lexend_500Medium } from '@expo-google-fonts/lexend/500Medium';
import { Lexend_600SemiBold } from '@expo-google-fonts/lexend/600SemiBold';
import { useFonts as useLexend } from '@expo-google-fonts/lexend/useFonts';
import { Sora_600SemiBold } from '@expo-google-fonts/sora/600SemiBold';
import { Sora_700Bold } from '@expo-google-fonts/sora/700Bold';
import { Sora_800ExtraBold } from '@expo-google-fonts/sora/800ExtraBold';
import { useFonts as useSora } from '@expo-google-fonts/sora/useFonts';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { hydrateMastery } from '@/course/masteryStore';
import { hydrateProgress } from '@/data/progressStore';
import { hydrateKnowledgeRetriever, hydrateQuestionBank } from '@/knowledge';

SplashScreen.preventAutoHideAsync().catch(() => {
  /* already prevented */
});

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const [soraLoaded, soraError] = useSora({
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
  });
  const [lexendLoaded, lexendError] = useLexend({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([
        hydrateProgress(),
        hydrateMastery(),
        hydrateQuestionBank().then(() => hydrateKnowledgeRetriever()),
      ]);
      if (!cancelled) setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fontsReady =
    (soraLoaded || !!soraError) && (lexendLoaded || !!lexendError);
  const ready = hydrated && fontsReady;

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
              fontFamily: Fonts.title,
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
        <Stack.Screen
          name="government-jobs"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </>
  );
}
