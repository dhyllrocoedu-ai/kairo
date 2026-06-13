import { colors, radius, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { readAsStringAsync, EncodingType } from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

interface ChatInputProps {
  onSend: (text: string, imageUrl?: string) => void;
  onTyping?: () => void;
  onSendPoll?: (question: string, options: string[]) => void;
  disabled?: boolean;
  showAttachment?: boolean;
  placeholder?: string;
  replyTo?: { id: string; senderUid: string; text: string } | null;
  onDismissReply?: () => void;
}

const EMOJI_LIST = [
  ['😀', '😂', '😍', '🤔', '😢', '😮', '😤', '😎'],
  ['👍', '❤️', '🔥', '🎉', '🙏', '💯', '⭐', '👏'],
  ['😂', '🥺', '🤣', '😭', '😘', '🥰', '😊', '🤗'],
];

export function ChatInput({ 
  onSend, 
  onTyping,
  onSendPoll,
  disabled = false, 
  showAttachment = true,
  placeholder = 'Type a message...',
  replyTo,
  onDismissReply,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [converting, setConverting] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function handleSend() {
    const trimmed = text.trim();
    if ((!trimmed && !selectedImage) || disabled || converting) return;
    setConverting(true);
    try {
      let imageToSend: string | undefined;
      if (selectedImage) {
        const compressed = await manipulateAsync(
          selectedImage,
          [{ resize: { width: 800 } }],
          { compress: 0.5, format: SaveFormat.JPEG },
        );
        const base64 = await readAsStringAsync(compressed.uri, {
          encoding: EncodingType.Base64,
        });
        imageToSend = `data:image/jpeg;base64,${base64}`;
      }
      await onSend(trimmed, imageToSend);
      setText('');
      setSelectedImage(null);
    } catch (error) {
      console.error('Failed to send message:', error);
      Alert.alert('Send failed', 'Your message could not be sent. Please try again.');
    } finally {
      setConverting(false);
    }
  }

  async function handlePickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos to send images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  }

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow camera access to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  }

  function handlePhotoAction() {
    Alert.alert('Send Photo', 'Choose an option', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Library', onPress: handlePickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function handleOpenPollCreator() {
    setShowPollCreator(true);
    setPollQuestion('');
    setPollOptions(['', '']);
  }

  function handleAddPollOption() {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  }

  function handleRemovePollOption(index: number) {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  }

  function handleSendPoll() {
    const trimmedQuestion = pollQuestion.trim();
    const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!trimmedQuestion || validOptions.length < 2 || !onSendPoll) return;
    onSendPoll(trimmedQuestion, validOptions);
    setShowPollCreator(false);
    setPollQuestion('');
    setPollOptions(['', '']);
  }

  const canSend = (text.trim().length > 0 || selectedImage) && !disabled && !converting;

  return (
    <View style={styles.container}>
      {/* Reply Preview */}
      {replyTo && (
        <View style={styles.replyPreview}>
          <View style={styles.replyPreviewBar} />
          <View style={styles.replyPreviewContent}>
            <Text style={styles.replyPreviewLabel}>Replying</Text>
            <Text style={styles.replyPreviewText} numberOfLines={1}>
              {replyTo.text}
            </Text>
          </View>
          <Pressable onPress={onDismissReply} style={styles.replyPreviewClose}>
            <Ionicons name="close" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>
      )}

      {/* Image Preview */}
      {selectedImage && (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
          <Pressable
            style={styles.removeImageButton}
            onPress={() => setSelectedImage(null)}
          >
            <Ionicons name="close-circle" size={20} color="#FFF" />
          </Pressable>
        </View>
      )}

      {/* Input Row */}
      <View style={styles.inputRow}>
        {showAttachment && (
          <Pressable style={styles.attachButton} onPress={handlePhotoAction} accessibilityRole="button" accessibilityLabel="Attach photo">
            <Ionicons name="camera-outline" size={22} color={colors.textSecondary} />
          </Pressable>
        )}
        {onSendPoll && (
          <Pressable style={styles.attachButton} onPress={handleOpenPollCreator} accessibilityRole="button" accessibilityLabel="Create poll">
            <Ionicons name="bar-chart-outline" size={22} color={colors.textSecondary} />
          </Pressable>
        )}
        <Pressable
          style={[styles.attachButton, showEmojiPicker && { backgroundColor: colors.surfaceElevated }]}
          onPress={() => setShowEmojiPicker(!showEmojiPicker)}
          accessibilityRole="button"
          accessibilityLabel={showEmojiPicker ? 'Close emoji picker' : 'Open emoji picker'}
        >
          <Ionicons
            name={showEmojiPicker ? 'happy' : 'happy-outline'}
            size={22}
            color={showEmojiPicker ? colors.primary : colors.textSecondary}
          />
        </Pressable>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={(val) => {
            setText(val);
            if (onTyping) {
              onTyping();
            }
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          multiline
          maxLength={2000}
          editable={!disabled}
          returnKeyType="default"
        />
        <Pressable
          style={[styles.sendButton, canSend ? styles.sendButtonActive : styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Ionicons name="send" size={20} color={canSend ? '#FFF' : colors.textSecondary} />
        </Pressable>
      </View>

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <View style={styles.emojiPicker}>
          {EMOJI_LIST.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.emojiRow}>
              {row.map((emoji) => (
                <Pressable
                  key={emoji}
                  style={styles.emojiItem}
                  onPress={() => {
                    setText((prev) => prev + emoji);
                  }}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Poll Creator Modal */}
      <Modal visible={showPollCreator} transparent animationType="slide">
        <View style={styles.pollModalOverlay}>
          <View style={styles.pollModalContent}>
            <View style={styles.pollModalHeader}>
              <Text style={styles.pollModalTitle}>Create Poll</Text>
              <Pressable onPress={() => setShowPollCreator(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <Text style={styles.pollLabel}>Question</Text>
            <TextInput
              style={styles.pollInput}
              value={pollQuestion}
              onChangeText={setPollQuestion}
              placeholder="Ask a question..."
              placeholderTextColor={colors.textMuted}
              maxLength={200}
            />

            <Text style={styles.pollLabel}>Options</Text>
            {pollOptions.map((option, index) => (
              <View key={index} style={styles.pollOptionRow}>
                <TextInput
                  style={styles.pollOptionInput}
                  value={option}
                  onChangeText={(val) => {
                    const next = [...pollOptions];
                    next[index] = val;
                    setPollOptions(next);
                  }}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={colors.textMuted}
                  maxLength={100}
                />
                {pollOptions.length > 2 && (
                  <Pressable onPress={() => handleRemovePollOption(index)}>
                    <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                  </Pressable>
                )}
              </View>
            ))}

            {pollOptions.length < 5 && (
              <Pressable style={styles.pollAddOption} onPress={handleAddPollOption}>
                <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                <Text style={styles.pollAddOptionText}>Add option</Text>
              </Pressable>
            )}

            <Pressable
              style={[
                styles.pollSendButton,
                (!pollQuestion.trim() || pollOptions.filter((o) => o.trim()).length < 2) && styles.pollSendButtonDisabled,
              ]}
              onPress={handleSendPoll}
              disabled={!pollQuestion.trim() || pollOptions.filter((o) => o.trim()).length < 2}
            >
              <Text style={styles.pollSendButtonText}>Send Poll</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: spacing.xs,
    marginLeft: 44,
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removeImageButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    maxHeight: 100,
    fontSize: 15,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  sendButtonActive: {
    backgroundColor: colors.primary,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceElevated,
  },

  // Reply Preview
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    marginLeft: 44,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
  },
  replyPreviewBar: {
    width: 3,
    height: 32,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  replyPreviewContent: {
    flex: 1,
  },
  replyPreviewLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    fontSize: 11,
  },
  replyPreviewText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  replyPreviewClose: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Emoji Picker
  emojiPicker: {
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  emojiItem: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 22,
  },

  // Poll Creator Modal
  pollModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  pollModalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  pollModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  pollModalTitle: {
    ...typography.heading,
    color: colors.text,
  },
  pollLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  pollInput: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
    marginBottom: spacing.lg,
  },
  pollOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  pollOptionInput: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
  },
  pollAddOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },
  pollAddOptionText: {
    ...typography.body,
    color: colors.primary,
  },
  pollSendButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pollSendButtonDisabled: {
    opacity: 0.5,
  },
  pollSendButtonText: {
    ...typography.subheading,
    color: colors.text,
  },
});