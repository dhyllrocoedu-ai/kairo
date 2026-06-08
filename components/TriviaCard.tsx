import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { Trivia } from '@/types';

type TriviaCardProps = {
  trivia: Trivia;
  onReveal?: () => void;
};

export function TriviaCard({ trivia, onReveal }: TriviaCardProps) {
  const [revealed, setRevealed] = useState(false);

  function handlePress() {
    if (!revealed) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setRevealed(true);
      onReveal?.();
    }
  }

  return (
    <Pressable onPress={handlePress} style={[styles.card, revealed && styles.cardRevealed]}>
      <View style={styles.header}>
        <Ionicons name="bulb" size={22} color={colors.warning} />
        <Text style={styles.label}>Tap to reveal</Text>
      </View>
      <Text style={styles.question}>{trivia.question}</Text>
      {revealed ? (
        <View style={styles.answerBox}>
          <Text style={styles.answerLabel}>Answer</Text>
          <Text style={styles.answer}>{trivia.answer}</Text>
        </View>
      ) : (
        <Text style={styles.hint}>Tap card for the answer</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardRevealed: { borderColor: colors.accent },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  label: { ...typography.label, color: colors.textMuted },
  question: { ...typography.subheading, color: colors.text, fontSize: 17 },
  hint: { ...typography.caption, color: colors.textMuted, marginTop: spacing.md },
  answerBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  answerLabel: { ...typography.label, color: colors.accent, marginBottom: spacing.xs },
  answer: { ...typography.body, color: colors.text },
});
