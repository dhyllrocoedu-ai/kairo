import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FAQS = [
  {
    q: 'How do I create a post?',
    a: 'Tap the + button in the bottom center of the home screen. Select photos from your library or take a new one, add a caption, choose a category, and tap Post.',
  },
  {
    q: 'How do I send a message?',
    a: 'Go to the Messages tab, tap the pencil icon to start a new chat, search for a user, and send them a message. You can also send photos and create polls in chats.',
  },
  {
    q: 'How do I use the gear database?',
    a: 'Browse gear from the Browse tab, filter by category (cameras, lenses, etc.), and tap any item to see full details including specs and trivia.',
  },
  {
    q: 'How do I create a collection?',
    a: 'Go to your Profile, tap the Collections tab, then tap "New Collection". Give it a name and description, then add posts from your feed or your own posts.',
  },
  {
    q: 'How does Kairo AI work?',
    a: 'Kairo AI is powered by Groq and can answer questions about photography, help with gear decisions, and provide tips. Find it in the Kairo AI tab.',
  },
  {
    q: 'How do I change my privacy settings?',
    a: 'Go to your Profile, scroll to Preferences, and tap Privacy. You can control profile visibility, activity status, and discovery settings.',
  },
  {
    q: 'How do I report a problem?',
    a: 'Go to Profile > Support > Send Feedback to submit a bug report or feature request. For urgent issues, use the Report option on posts or in chat settings.',
  },
];

export default function HelpScreen() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Help Center" showBack />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Frequently Asked Questions</Text>
        <Text style={styles.subtitle}>
          Browse common questions below, or contact us directly.
        </Text>

        {FAQS.map((faq, index) => (
          <Pressable
            key={index}
            style={[styles.faqItem, expandedIndex === index && styles.faqItemExpanded]}
            onPress={() => setExpandedIndex(expandedIndex === index ? null : index)}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{faq.q}</Text>
              <Ionicons
                name={expandedIndex === index ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </View>
            {expandedIndex === index && (
              <Text style={styles.faqAnswer}>{faq.a}</Text>
            )}
          </Pressable>
        ))}

        <View style={styles.contactSection}>
          <Ionicons name="chatbubble-ellipses-outline" size={32} color={colors.primary} />
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactText}>
            Send us a feedback message and we'll get back to you.
          </Text>
          <Pressable
            style={styles.contactButton}
            onPress={() => router.push('/feedback' as any)}
          >
            <Ionicons name="send" size={18} color="#FFF" />
            <Text style={styles.contactButtonText}>Send Feedback</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  heading: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  faqItem: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  faqItemExpanded: {
    borderColor: colors.primary,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  faqQuestion: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    fontWeight: '600',
  },
  faqAnswer: {
    ...typography.body,
    color: colors.textSecondary,
    padding: spacing.md,
    paddingTop: 0,
    lineHeight: 20,
  },
  contactSection: {
    marginTop: spacing.xl,
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactTitle: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  contactText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  contactButtonText: {
    ...typography.subheading,
    color: '#FFF',
  },
});
