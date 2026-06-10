import { colors, radius, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

interface ChatInputProps {
  onSend: (text: string, imageUrl?: string) => void;
  onTyping?: () => void;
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
  disabled = false, 
  showAttachment = true,
  placeholder = 'Type a message...',
  replyTo,
  onDismissReply,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSend() {
    const trimmed = text.trim();
    if ((!trimmed && !selectedImage) || disabled) return;
    onSend(trimmed, selectedImage || undefined);
    setText('');
    setSelectedImage(null);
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

  const canSend = (text.trim().length > 0 || selectedImage) && !disabled;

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
});