import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createFeedback } from '@/lib/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FEEDBACK_TYPES = [
  { value: 'bug' as const, label: 'Bug Report', icon: 'bug-outline', color: '#E74C3C' },
  { value: 'feature' as const, label: 'Feature Request', icon: 'bulb-outline', color: '#F39C12' },
  { value: 'general' as const, label: 'General Feedback', icon: 'chatbubble-outline', color: '#3498DB' },
  { value: 'support' as const, label: 'Support', icon: 'help-circle-outline', color: '#2ECC71' },
];

const PRIORITIES = [
  { value: 'low' as const, label: 'Low', color: '#95A5A6' },
  { value: 'medium' as const, label: 'Medium', color: '#F39C12' },
  { value: 'high' as const, label: 'High', color: '#E67E22' },
  { value: 'critical' as const, label: 'Critical', color: '#E74C3C' },
];

export default function FeedbackScreen() {
  const { user } = useAuth();
  const [type, setType] = useState<'bug' | 'feature' | 'general' | 'support'>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to submit feedback.');
      return;
    }

    if (!subject.trim()) {
      Alert.alert('Subject Required', 'Please enter a subject for your feedback.');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Message Required', 'Please describe your feedback in detail.');
      return;
    }

    setSubmitting(true);
    try {
      await createFeedback({
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userEmail: user.email || undefined,
        type,
        subject: subject.trim(),
        message: message.trim(),
        priority,
      });

      Alert.alert(
        'Feedback Submitted',
        'Thank you for your feedback! We\'ll review it and get back to you soon.',
        [
          {
            text: 'Submit Another',
            onPress: () => {
              setSubject('');
              setMessage('');
              setType('general');
              setPriority('medium');
            },
          },
          {
            text: 'Go Back',
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error: any) {
      console.error('Failed to submit feedback:', error);
      Alert.alert('Error', 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const selectedType = FEEDBACK_TYPES.find((t) => t.value === type);
  const selectedPriority = PRIORITIES.find((p) => p.value === priority);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScreenHeader
          title="Send Feedback"
          subtitle="Help us improve Kairo"
          showBack
          onBackPress={() => router.back()}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Feedback Type */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Feedback Type</Text>
            <Pressable
              style={styles.pickerButton}
              onPress={() => {
                setShowTypePicker(!showTypePicker);
                setShowPriorityPicker(false);
              }}
            >
              <Ionicons
                name={selectedType?.icon as any}
                size={20}
                color={selectedType?.color}
              />
              <Text style={styles.pickerButtonText}>{selectedType?.label}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
            </Pressable>

            {showTypePicker && (
              <View style={styles.pickerDropdown}>
                {FEEDBACK_TYPES.map((t) => (
                  <Pressable
                    key={t.value}
                    style={[
                      styles.pickerOption,
                      type === t.value && styles.pickerOptionActive,
                    ]}
                    onPress={() => {
                      setType(t.value);
                      setShowTypePicker(false);
                    }}
                  >
                    <Ionicons name={t.icon as any} size={18} color={t.color} />
                    <Text
                      style={[
                        styles.pickerOptionText,
                        type === t.value && styles.pickerOptionTextActive,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Priority */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Priority</Text>
            <Pressable
              style={styles.pickerButton}
              onPress={() => {
                setShowPriorityPicker(!showPriorityPicker);
                setShowTypePicker(false);
              }}
            >
              <View style={[styles.priorityDot, { backgroundColor: selectedPriority?.color }]} />
              <Text style={styles.pickerButtonText}>{selectedPriority?.label}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
            </Pressable>

            {showPriorityPicker && (
              <View style={styles.pickerDropdown}>
                {PRIORITIES.map((p) => (
                  <Pressable
                    key={p.value}
                    style={[
                      styles.pickerOption,
                      priority === p.value && styles.pickerOptionActive,
                    ]}
                    onPress={() => {
                      setPriority(p.value);
                      setShowPriorityPicker(false);
                    }}
                  >
                    <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                    <Text
                      style={[
                        styles.pickerOptionText,
                        priority === p.value && styles.pickerOptionTextActive,
                      ]}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Subject */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subject</Text>
            <TextInput
              style={styles.textInput}
              value={subject}
              onChangeText={setSubject}
              placeholder="Brief summary of your feedback..."
              placeholderTextColor={colors.textMuted}
              maxLength={150}
            />
            <Text style={styles.charCount}>{subject.length}/150</Text>
          </View>

          {/* Message */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <TextInput
              style={styles.messageInput}
              value={message}
              onChangeText={setMessage}
              placeholder="Describe your feedback in detail. For bugs, include steps to reproduce..."
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={3000}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{message.length}/3000</Text>
          </View>

          {/* Help Text */}
          <View style={styles.helpCard}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.helpText}>
              {type === 'bug'
                ? 'For bug reports, please include: what you were doing, what happened, and what you expected to happen.'
                : type === 'feature'
                ? 'For feature requests, describe what you\'d like to see and why it would be helpful.'
                : 'Your feedback helps us make Kairo better for everyone. We review all submissions.'}
            </Text>
          </View>

          {/* Submit Button */}
          <Pressable
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#FFF" />
                <Text style={styles.submitButtonText}>Submit Feedback</Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 4,
  },

  // Section
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Picker Button
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  pickerButtonText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  pickerDropdown: {
    marginTop: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xs,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  pickerOptionActive: {
    backgroundColor: colors.primary + '15',
  },
  pickerOptionText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  pickerOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },

  // Priority Dot
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  // Text Input
  textInput: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  messageInput: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 150,
  },
  charCount: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
  },

  // Help Card
  helpCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primary + '10',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  helpText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },

  // Submit Button
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    ...typography.subheading,
    color: '#FFF',
    fontWeight: '600',
  },
});