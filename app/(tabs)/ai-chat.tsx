import { ChatInput } from '@/components/ChatInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { sendGroqMessage, type GroqMessage } from '@/lib/groq';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AiChatMessage {
  id: string;
  text: string;
  senderUid: string; // 'user' or 'ai'
  timestamp: number;
  readBy: string[];
  type?: 'text';
}

const QUICK_PROMPTS = [
  { label: '📷 Camera recommendation', prompt: 'I need a camera recommendation for a beginner photographer with a budget of $1000.' },
  { label: '🎯 Lens advice', prompt: 'What lens should I use for portrait photography?' },
  { label: '💡 Lighting tips', prompt: 'Give me tips for shooting in low light without a flash.' },
  { label: '⚙️ Settings help', prompt: 'What camera settings should I use for sunset landscape photography?' },
  { label: '🔍 Gear comparison', prompt: 'Compare the Sony A7 IV and Canon R6 Mark II for hybrid shooting.' },
  { label: '🎬 Video tips', prompt: 'What are the best settings for cinematic video on a mirrorless camera?' },
];

export default function AIChatScreen() {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [conversation, setConversation] = useState<GroqMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  // Load API key from env
  useEffect(() => {
    const key = process.env.EXPO_PUBLIC_GROQ_API_KEY || null;
    setApiKey(key);
  }, []);

  // Keyboard listeners for Android
  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      // Scroll to bottom when keyboard opens
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    });
    const hideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  // Welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: AiChatMessage = {
        id: 'welcome',
        text: "Hey there! 👋 I'm Kairo AI, your photography and cinematography expert assistant.\n\nI can help you with:\n• Camera & lens recommendations\n• Photography tips & techniques\n• Camera settings advice\n• Gear comparisons\n• Lighting setups\n\nAsk me anything or try one of the quick prompts below!",
        senderUid: 'ai',
        timestamp: Date.now(),
        readBy: ['user'],
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  async function handleSend(text: string) {
    if (!text.trim() || loading) return;

    if (!apiKey) {
      Alert.alert(
        'API Key Missing',
        'Groq API key is not configured. Please add EXPO_PUBLIC_GROQ_API_KEY to your .env file.',
      );
      return;
    }

    // Add user message
    const userMessage: AiChatMessage = {
      id: `user-${Date.now()}`,
      text: text.trim(),
      senderUid: 'user',
      timestamp: Date.now(),
      readBy: ['ai'],
    };

    setMessages((prev) => [userMessage, ...prev]);
    setLoading(true);

    // Update conversation history
    const newConversation: GroqMessage[] = [
      ...conversation,
      { role: 'user', content: text.trim() },
    ];
    setConversation(newConversation);

    // Scroll to bottom immediately when sending
    setTimeout(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, 50);

    try {
      const result = await sendGroqMessage(newConversation, apiKey);

      if (result.error) {
        const errorMessage: AiChatMessage = {
          id: `error-${Date.now()}`,
          text: `Sorry, I encountered an error: ${result.error}\n\nPlease try again.`,
          senderUid: 'ai',
          timestamp: Date.now(),
          readBy: ['user'],
        };
        setMessages((prev) => [errorMessage, ...prev]);
      } else {
        // Add AI response
        const aiMessage: AiChatMessage = {
          id: `ai-${Date.now()}`,
          text: result.response,
          senderUid: 'ai',
          timestamp: Date.now(),
          readBy: ['user'],
        };
        setMessages((prev) => [aiMessage, ...prev]);

        // Update conversation with AI response
        setConversation((prev) => [
          ...prev,
          { role: 'assistant', content: result.response },
        ]);
      }
    } catch (error: any) {
      const errorMessage: AiChatMessage = {
        id: `error-${Date.now()}`,
        text: `Sorry, something went wrong: ${error.message}\n\nPlease try again.`,
        senderUid: 'ai',
        timestamp: Date.now(),
        readBy: ['user'],
      };
      setMessages((prev) => [errorMessage, ...prev]);
    } finally {
      setLoading(false);
      // Scroll to bottom after response
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 150);
    }
  }

  function handleQuickPrompt(prompt: string) {
    handleSend(prompt);
  }

  function handleClearChat() {
    Alert.alert('Clear Chat', 'Are you sure you want to clear this conversation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setConversation([]);
          setMessages([]);
          // Re-add welcome message
          const welcomeMessage: AiChatMessage = {
            id: `welcome-${Date.now()}`,
            text: "Hey there! 👋 I'm Kairo AI, your photography and cinematography expert assistant.\n\nI can help you with:\n• Camera & lens recommendations\n• Photography tips & techniques\n• Camera settings advice\n• Gear comparisons\n• Lighting setups\n\nAsk me anything or try one of the quick prompts below!",
            senderUid: 'ai',
            timestamp: Date.now(),
            readBy: ['user'],
          };
          setMessages([welcomeMessage]);
        },
      },
    ]);
  }

  function formatMessageTime(ts: number): string {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.headerInfo}>
          <View style={styles.headerTitleRow}>
            <View style={styles.aiAvatarHeader}>
              <Ionicons name="sparkles" size={18} color={colors.accent} />
            </View>
            <Text style={styles.headerTitle}>Kairo AI</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            {loading ? 'Thinking...' : 'Photography Expert Assistant'}
          </Text>
        </View>
        <Pressable onPress={handleClearChat} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>

      {/* Messages List */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.messagesContainer}>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            inverted
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            scrollEnabled={true}
            onScrollBeginDrag={Keyboard.dismiss}
            contentContainerStyle={[
              styles.messagesList,
              { paddingBottom: 90 + (Platform.OS === 'android' ? keyboardHeight : 0) }
            ]}
            renderItem={({ item }) => {
              const isMine = item.senderUid === 'user';
              return (
                <View style={[styles.messageRow, isMine ? styles.messageRowMine : styles.messageRowOther]}>
                  {!isMine && (
                    <View style={styles.aiAvatar}>
                      <Ionicons name="sparkles" size={14} color={colors.accent} />
                    </View>
                  )}
                  <View style={[styles.messageBubble, isMine ? styles.messageBubbleMine : styles.messageBubbleOther]}>
                    <Text style={[styles.messageText, isMine ? styles.messageTextMine : styles.messageTextOther]}>
                      {item.text}
                    </Text>
                    <Text style={[styles.messageTime, isMine ? styles.timeMine : styles.timeOther]}>
                      {formatMessageTime(item.timestamp)}
                    </Text>
                  </View>
                  {isMine && <View style={styles.avatarPlaceholder} />}
                </View>
              );
            }}
            ListFooterComponent={
              messages.length <= 2 ? (
                <View style={styles.quickPromptsContainer}>
                  <Text style={styles.quickPromptsTitle}>Quick Prompts</Text>
                  <View style={styles.quickPromptsGrid}>
                    {QUICK_PROMPTS.map((prompt, index) => (
                      <Pressable
                        key={index}
                        style={[styles.quickPromptButton, loading && styles.quickPromptButtonDisabled]}
                        onPress={() => handleQuickPrompt(prompt.prompt)}
                        disabled={loading}
                      >
                        <Text style={styles.quickPromptText}>{prompt.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null
            }
          />

          {/* Typing Indicator */}
          {loading && (
            <View style={styles.typingIndicator}>
              <View style={styles.aiAvatarSmall}>
                <Ionicons name="sparkles" size={12} color={colors.accent} />
              </View>
              <View style={styles.typingBubble}>
                <View style={styles.typingDots}>
                  <View style={[styles.typingDot, styles.typingDot1]} />
                  <View style={[styles.typingDot, styles.typingDot2]} />
                  <View style={[styles.typingDot, styles.typingDot3]} />
                </View>
              </View>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>

      {/* Input Area - positioned absolutely above keyboard */}
      <View 
        style={[
          styles.inputContainer,
          Platform.OS === 'android' && keyboardHeight > 0 && {
            bottom: keyboardHeight,
          }
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.inputWrapper} pointerEvents="auto">
          <ChatInput 
            onSend={handleSend} 
            disabled={loading} 
            showAttachment={false} 
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
  },
  aiAvatarHeader: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  clearButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.subheading,
    color: colors.text,
    fontWeight: '700',
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 46,
    marginTop: 2,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  messageRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    alignItems: 'flex-end',
  },
  messageRowMine: {
    justifyContent: 'flex-end',
  },
  messageRowOther: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    marginBottom: 4,
    flexShrink: 0,
  },
  avatarPlaceholder: {
    width: 28,
    flexShrink: 0,
  },
  messageBubble: {
    flexShrink: 1,
    maxWidth: '78%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  messageBubbleMine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageText: {
    ...typography.body,
    lineHeight: 20,
  },
  messageTextMine: {
    color: '#FFF',
  },
  messageTextOther: {
    color: colors.text,
  },
  messageTime: {
    ...typography.caption,
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeMine: {
    color: 'rgba(255,255,255,0.6)',
  },
  timeOther: {
    color: colors.textSecondary,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  aiAvatarSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    marginBottom: 4,
  },
  typingBubble: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
  },
  typingDot1: {
    opacity: 0.4,
  },
  typingDot2: {
    opacity: 0.7,
  },
  typingDot3: {
    opacity: 1,
  },
  inputContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 100,
  },
  inputWrapper: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  quickPromptsContainer: {
    paddingVertical: spacing.md,
  },
  quickPromptsTitle: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  quickPromptsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  quickPromptButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPromptButtonDisabled: {
    opacity: 0.5,
  },
  quickPromptText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
  },
});