import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { TUTOR_MESSAGES, TUTOR_SUGGESTIONS } from '@/constants/mockData';
import { Colors, Radii, Shadows, Spacing, TouchTarget, Typography } from '@/constants/theme';

export default function TutorScreen() {
  const [draft, setDraft] = useState('');

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}>
      <Screen scroll={false} contentStyle={styles.screenContent}>
        <AppHeader title="AI Tutor" greeting="Ask anything about Gujarati" />

        <View style={styles.intro}>
          <Mascot size="sm" variant="face" animated={false} />
          <Text style={styles.introText}>
            Friendly explanations grounded in your level — Gemini coming soon.
          </Text>
        </View>

        <ScrollView
          style={styles.threadScroll}
          contentContainerStyle={styles.thread}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive">
          {TUTOR_MESSAGES.map((message) => {
            const isUser = message.role === 'user';
            return (
              <View
                key={message.id}
                style={[styles.bubbleRow, isUser ? styles.userRow : styles.tutorRow]}>
                {!isUser ? <Mascot size="sm" variant="face" animated={false} /> : null}
                <View style={[styles.bubble, isUser ? styles.userBubble : styles.tutorBubble]}>
                  <Text style={[styles.bubbleText, isUser && styles.userBubbleText]}>
                    {message.text}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.suggestions}>
          {TUTOR_SUGGESTIONS.map((prompt) => (
            <Pressable
              key={prompt}
              accessibilityRole="button"
              onPress={() => setDraft(prompt)}
              style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}>
              <Text style={styles.suggestionText} numberOfLines={1}>
                {prompt}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask about grammar, words, or phrases..."
            placeholderTextColor={Colors.muted}
            style={styles.input}
            multiline
            maxLength={400}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}>
            <Icon ios="paperplane.fill" android="send" size={18} color={Colors.white} />
          </Pressable>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  screenContent: {
    paddingBottom: Spacing.sm,
    flex: 1,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.accentSoft,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  introText: {
    ...Typography.body,
    flex: 1,
    color: Colors.text,
  },
  threadScroll: {
    flex: 1,
    minHeight: 120,
  },
  thread: {
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    maxWidth: '100%',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  tutorRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: Radii.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  tutorBubble: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: Radii.sm,
    ...Shadows.card,
  },
  userBubble: {
    backgroundColor: Colors.accentDeep,
    borderBottomRightRadius: Radii.sm,
  },
  bubbleText: {
    ...Typography.body,
    color: Colors.text,
  },
  userBubbleText: {
    color: Colors.white,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  suggestion: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  suggestionText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radii.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    ...Shadows.card,
  },
  input: {
    flex: 1,
    minHeight: TouchTarget,
    maxHeight: 110,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Platform.OS === 'ios' ? Spacing.md : Spacing.sm,
    color: Colors.text,
    fontSize: 15,
    fontWeight: '500',
  },
  sendBtn: {
    width: TouchTarget,
    height: TouchTarget,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
