import { ChatInput } from '@/components/ChatInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { sendGroqMessage, type GroqMessage } from '@/lib/groq';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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

export default function AiChatScreen() {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [conversation, setConversation] = useState<GroqMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  const flatListRef = useRef<FlatList>(null);

  // Load API key from env
  useEffect(() => {
    const key = process.env.EXPO_PUBLIC_GROQ_API_KEY || null;
    setApiKey(key);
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
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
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
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 10}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <View style={styles.headerInfo}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="sparkles" size={20} color={colors.accent} />
              <Text style={styles.headerTitle}>Kairo AI</Text>
            </View>
            <Text style={styles.headerSubtitle}>
              {loading ? 'Thinking...' : 'Photography Expert Assistant'}
            </Text>
          </View>
          <Pressable onPress={handleClearChat} style={styles.backButton}>
            <Ionicons name="trash-outline" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          inverted
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isMine = item.senderUid === 'user';
            return (
              <View style={[styles.messageRow, isMine ? styles.messageRowMine : styles.messageRowOther]}>
                {!isMine && (
                  <View style={styles.aiAvatar}>
                    <Ionicons name="sparkles" size={16} color={colors.accent} />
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
                {isMine && <View style={styles.aiAvatarPlaceholder} />}
              </View>
            );
          }}
          contentContainerStyle={styles.messagesList}
          ListFooterComponent={
            messages.length <= 2 ? (
              <View style={styles.quickPromptsContainer}>
                <Text style={styles.quickPromptsTitle}>Quick Prompts</Text>
                <View style={styles.quickPromptsGrid}>
                  {QUICK_PROMPTS.map((prompt, index) => (
                    <Pressable
                      key={index}
                      style={styles.quickPromptButton}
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
            <View style={styles.typingDots}>
              <View style={[styles.typingDot, styles.typingDot1]} />
              <View style={[styles.typingDot, styles.typingDot2]} />
              <View style={[styles.typingDot, styles.typingDot3]} />
            </View>
            <Text style={styles.typingText}>Kairo AI is thinking...</Text>
          </View>
        )}

        {/* Input */}
        <ChatInput onSend={handleSend} disabled={loading} showAttachment={false} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  messagesList: {
    paddingVertical: spacing.sm,
  },
  messageRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
    alignItems: 'flex-end',
  },
  messageRowMine: {
    justifyContent: 'flex-end',
  },
  messageRowOther: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    marginBottom: 4,
  },
  aiAvatarPlaceholder: {
    width: 32,
  },
  messageBubble: {
    maxWidth: '75%',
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
    marginTop: 2,
    alignSelf: 'flex-end',
  },
  timeMine: {
    color: 'rgba(255,255,255,0.7)',
  },
  timeOther: {
    color: colors.textSecondary,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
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
  typingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  quickPromptsContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  quickPromptsTitle: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickPromptsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  quickPromptButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPromptText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
  },
});
