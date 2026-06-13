import { ChatBubble } from '@/components/ChatBubble';
import { ChatInput } from '@/components/ChatInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { deleteMessage, getFirestoreDb, sendMessage, sendMessageWithImage, sendPoll, toggleReaction, voteOnPoll } from '@/lib/firestore';
import { routes } from '@/lib/routes';
import type { Chat, ChatMessage, ChatParticipantDetails } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import {
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type MessageListItem =
  | { type: 'message'; message: ChatMessage; messagesIndex: number }
  | { type: 'date-separator'; date: string; timestamp: number };

function getDateLabel(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) return 'Today';
  if (isYesterday) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function buildMessageItems(messages: ChatMessage[]): MessageListItem[] {
  const items: MessageListItem[] = [];
  let lastDate: string | null = null;

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const msgDate = new Date(msg.timestamp).toDateString();
    if (msgDate !== lastDate) {
      if (lastDate !== null) {
        items.push({ type: 'date-separator', date: getDateLabel(msg.timestamp), timestamp: msg.timestamp });
      }
      lastDate = msgDate;
    }
    items.push({ type: 'message', message: msg, messagesIndex: i });
  }

  return items;
}

export default function ChatRoomScreen() {
  const { id: chatId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [otherTyping, setOtherTyping] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [reactingToMessage, setReactingToMessage] = useState<ChatMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [replyToMessage, setReplyToMessage] = useState<ChatMessage | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flatListRef = useRef<FlatList>(null);
  const scrollOffsetRef = useRef(0);
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === 'android';

  // Listen for keyboard events
  useEffect(() => {
    const keyboardDidShow = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const keyboardDidHide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      keyboardDidShow.remove();
      keyboardDidHide.remove();
    };
  }, []);

  // Load chat details
  useEffect(() => {
    if (!chatId || !user?.uid) return;

    const db = getFirestoreDb();
    if (!db) return;

    const chatRef = doc(db, 'chats', chatId);
    const unsubscribe = onSnapshot(chatRef, (snap) => {
      if (snap.exists()) {
        setChat({ id: snap.id, ...snap.data() } as Chat);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [chatId, user?.uid]);

  // Reset unreadCount when entering the chat
  useEffect(() => {
    if (!chatId || !user?.uid || !chat) return;
    const currentUnread = chat.unreadCount?.[user.uid] ?? 0;
    if (currentUnread > 0) {
      const db = getFirestoreDb();
      if (!db) return;
      const chatRef = doc(db, 'chats', chatId);
      updateDoc(chatRef, { [`unreadCount.${user.uid}`]: 0 }).catch(() => {});
    }
  }, [chatId, user?.uid, chat]);

  // Load messages with real-time listener
  useEffect(() => {
    if (!chatId || !user?.uid) return;

    const db = getFirestoreDb();
    if (!db) return;

    const messagesRef = collection(db, `chats/${chatId}/messages`);
    const q = query(messagesRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs: ChatMessage[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as ChatMessage[];
        setMessages(msgs);
      },
      (error) => {
        console.error('Error loading messages:', error);
      },
    );

    return () => unsubscribe();
  }, [chatId, user?.uid]);

  // Mark unread messages as read when entering chat
  useEffect(() => {
    if (!chatId || !user?.uid || messages.length === 0) return;

    const unreadMessages = messages.filter(
      (msg) => msg.senderUid !== user.uid && !msg.readBy.includes(user.uid),
    );
    if (unreadMessages.length === 0) return;

    const db = getFirestoreDb();
    if (!db) return;

    // Use a single batch write for efficiency
    const batch = writeBatch(db);
    unreadMessages.forEach((msg) => {
      const msgRef = doc(db, `chats/${chatId}/messages/${msg.id}`);
      batch.update(msgRef, {
        readBy: arrayUnion(user.uid),
      });
    });
    batch.commit().catch(() => {});
  }, [chatId, user?.uid, messages]);

  // Update typing indicator in Firestore
  function handleTyping() {
    if (!chatId || !user?.uid) return;

    // Clear existing timer
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    // Set typing status
    const db = getFirestoreDb();
    if (!db) return;
    const chatRef = doc(db, 'chats', chatId);
    updateDoc(chatRef, {
      [`typing.${user.uid}`]: true,
    }).catch(() => {});

    // Clear after 2 seconds of inactivity
    typingTimerRef.current = setTimeout(() => {
      const db = getFirestoreDb();
      if (!db) return;
      const chatRef = doc(db, 'chats', chatId);
      updateDoc(chatRef, {
        [`typing.${user.uid}`]: false,
      }).catch(() => {});
    }, 2000);
  }

  // Listen for other user's typing status
  useEffect(() => {
    if (!chatId || !user?.uid) return;

    const db = getFirestoreDb();
    if (!db) return;

    const chatRef = doc(db, 'chats', chatId);
    const unsub = onSnapshot(chatRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      const typing = data.typing || {};
      const otherIsTyping = Object.entries(typing)
        .some(([uid, isTyping]) => uid !== user?.uid && isTyping === true);
      setOtherTyping(otherIsTyping);
    });

    return () => {
      unsub();
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
      // Clear own typing status on unmount
      if (chatId && user?.uid) {
        const db = getFirestoreDb();
        if (db) {
          const chatRef = doc(db, 'chats', chatId);
          updateDoc(chatRef, {
            [`typing.${user.uid}`]: false,
          }).catch(() => {});
        }
      }
    };
  }, [chatId, user?.uid]);

  function handleMessageLongPress(msg: ChatMessage) {
    if (!user?.uid) return;
    if (msg.senderUid === user.uid) {
      Alert.alert(
        'Delete Message',
        'Are you sure you want to delete this message?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteMessage(chatId, msg.id);
              } catch (err) {
                console.error('Failed to delete message:', err);
              }
            },
          },
        ],
      );
    } else {
      setReactingToMessage(msg);
    }
  }

  async function handleReact(emoji: string) {
    if (!user?.uid || !reactingToMessage) return;
    try {
      await toggleReaction(chatId, reactingToMessage.id, user.uid, emoji);
    } catch (err) {
      console.error('Failed to toggle reaction:', err);
    }
    setReactingToMessage(null);
  }

  async function handleSend(text: string, imageUrl?: string) {
    if (!chatId || !user?.uid) return;
    if (!text.trim() && !imageUrl) return;

    const replyData = replyToMessage
      ? { messageId: replyToMessage.id, senderUid: replyToMessage.senderUid, text: replyToMessage.text }
      : undefined;

    setSending(true);
    // Prevent ChatInput from re-triggering conversion/send while Firestore request is in-flight
    // (esp. for images, where base64 conversion can be slow on device)
    // NOTE: ChatInput also guards with `converting`.

    try {
      if (imageUrl) {
        await sendMessageWithImage(chatId, user.uid, text, imageUrl, undefined, replyData);
      } else {
        await sendMessage(chatId, user.uid, text, replyData);
      }

      setReplyToMessage(null);
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    } catch (error) {
      console.error('Failed to send message:', error);
      Alert.alert('Send failed', 'Your message could not be sent. Please try again.');
    } finally {
      // Ensure the input is never left disabled after a failed send
      setSending(false);
    }
  }

  async function handleSendPoll(question: string, options: string[]) {
    if (!chatId || !user?.uid) return;
    try {
      await sendPoll(chatId, user.uid, question, options);
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    } catch (error) {
      console.error('Failed to send poll:', error);
    }
  }

  async function handleVote(poll: ChatMessage['poll'], optionIndex: number) {
    if (!chatId || !user?.uid || !poll) return;
    // Find the message ID for this poll by matching poll question + options
    const pollMsg = messages.find(
      (m) => m.poll?.question === poll.question && m.poll?.createdAt === poll.createdAt,
    );
    if (!pollMsg) return;
    try {
      await voteOnPoll(chatId, pollMsg.id, user.uid, optionIndex);
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  }

  function handleSwipeToReply(msg: ChatMessage) {
    setReplyToMessage(msg);
  }

  function getOtherParticipant(): ChatParticipantDetails | null {
    if (!chat || !user?.uid || chat.type === 'group') return null;
    return chat.participantDetails?.find((p: ChatParticipantDetails) => p.uid !== user.uid) || null;
  }

  function getOtherParticipantName(): string {
    if (!chat || !user?.uid) return 'Chat';
    if (chat.type === 'group') return chat.name;
    const other = getOtherParticipant();
    return other?.displayName || chat.name || 'Chat';
  }

  function getSenderName(uid: string): string {
    if (!chat) return '';
    const participant = chat.participantDetails?.find((p: ChatParticipantDetails) => p.uid === uid);
    return participant?.displayName || 'Unknown';
  }

  const displayMessages = searchQuery.trim()
    ? messages.filter((m) => m.text?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;
  const messageItems = buildMessageItems(displayMessages);

  function handleScroll(event: { nativeEvent: { contentOffset: { y: number } } }) {
    const offsetY = event.nativeEvent.contentOffset.y;
    scrollOffsetRef.current = offsetY;
    setShowScrollToBottom(offsetY > 100);
  }

  function scrollToBottom() {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setShowScrollToBottom(false);
  }

  function shouldShowTimestamp(): boolean {
    return true;
  }

  if (!user) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Sign in Required</Text>
          <View style={styles.backButton} />
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!chat) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Chat not found</Text>
          <View style={styles.backButton} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: keyboardHeight }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        {chat.type === 'direct' ? (
          <>
            <View style={styles.headerAvatarContainer}>
              {getOtherParticipant()?.photoURL ? (
                <Image
                  source={{ uri: getOtherParticipant()?.photoURL }}
                  style={styles.headerAvatar}
                />
              ) : (
                <View style={styles.headerAvatarPlaceholder}>
                  <Ionicons name="person" size={18} color={colors.textSecondary} />
                </View>
              )}
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {getOtherParticipantName()}
              </Text>
              <View style={styles.headerPresence}>
                <View style={[styles.presenceDot, getOtherParticipant()?.isOnline && styles.presenceDotOnline]} />
                <Text style={styles.headerSubtitle}>
                  {getOtherParticipant()?.isOnline ? 'Online' : 'Offline'}
                </Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {getOtherParticipantName()}
            </Text>
            {chat.type === 'group' && (
              <Text style={styles.headerSubtitle}>
                {chat.participants.length} members
              </Text>
            )}
          </View>
        )}
        <Pressable
          style={styles.backButton}
          onPress={() => setShowSearch((v) => !v)}
        >
          <Ionicons name="search-outline" size={22} color={showSearch ? colors.primary : colors.text} />
        </Pressable>
        <Pressable
          onPress={() => router.push(routes.chatSettings(chatId))}
          style={styles.backButton}
        >
          <Ionicons name="ellipsis-vertical" size={24} color={colors.text} />
        </Pressable>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search messages..."
            placeholderTextColor={colors.textMuted}
            autoFocus
          />
          <Pressable onPress={() => { setSearchQuery(''); setShowSearch(false); }}>
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </Pressable>
        </View>
      )}

      {/* Messages */}
      <View style={styles.messagesContainer}>
        <FlatList
          ref={flatListRef}
          data={messageItems}
          keyExtractor={(item) => (item.type === 'message' ? `msg-${item.message.id}` : `date-${item.timestamp}`)}
          inverted
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          onScroll={handleScroll}
          scrollEventThrottle={100}
          renderItem={({ item }) => {
            if (item.type === 'date-separator') {
              return (
                <View style={styles.dateSeparator}>
                  <View style={styles.dateSeparatorLine} />
                  <Text style={styles.dateSeparatorText}>{item.date}</Text>
                  <View style={styles.dateSeparatorLine} />
                </View>
              );
            }

            return (
              <ChatBubble
                message={item.message}
                isMine={item.message.senderUid === user.uid}
                currentUserId={user.uid}
                showTimestamp={shouldShowTimestamp()}
                isGroup={chat.type === 'group'}
                senderName={getSenderName(item.message.senderUid)}
                onLongPress={handleMessageLongPress}
                onReact={handleMessageLongPress}
                onSwipeToReply={handleSwipeToReply}
                onVote={handleVote}
                otherParticipantName={getOtherParticipant()?.displayName}
              />
            );
          }}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={
            <View style={styles.emptyMessages}>
              <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubtext}>Send a message to start the conversation!</Text>
            </View>
          }
        />
      </View>

      {/* Typing Indicator */}
      {otherTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>
            {getOtherParticipantName()} is typing...
          </Text>
          <View style={styles.typingDots}>
            <View style={[styles.typingDot, styles.typingDot1]} />
            <View style={[styles.typingDot, styles.typingDot2]} />
            <View style={[styles.typingDot, styles.typingDot3]} />
          </View>
        </View>
      )}

      {/* Scroll to bottom FAB */}
      {showScrollToBottom && (
        <Pressable style={styles.scrollToBottomFab} onPress={scrollToBottom}>
          <Ionicons name="chevron-down" size={24} color={colors.text} />
        </Pressable>
      )}

      {/* Input - pushed up by keyboard padding on container */}
      <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <ChatInput onSend={handleSend} onTyping={handleTyping} onSendPoll={handleSendPoll} disabled={sending} replyTo={replyToMessage} onDismissReply={() => setReplyToMessage(null)} />
      </View>

      {/* Reaction Picker Modal */}
      <Modal
        visible={reactingToMessage !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setReactingToMessage(null)}
      >
        <Pressable
          style={styles.reactionOverlay}
          onPress={() => setReactingToMessage(null)}
        >
          <View style={styles.reactionPicker}>
            {['❤️', '😂', '😮', '😢', '🙏', '🔥', '👍', '👎'].map((emoji) => (
              <Pressable
                key={emoji}
                style={styles.reactionOption}
                onPress={() => handleReact(emoji)}
              >
                <Text style={styles.reactionOptionEmoji}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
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
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarContainer: {
    marginRight: spacing.sm,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
  },
  headerAvatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  headerTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  headerPresence: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  presenceDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.textMuted,
  },
  presenceDotOnline: {
    backgroundColor: '#34C759',
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  dateSeparatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dateSeparatorText: {
    ...typography.caption,
    color: colors.textMuted,
    marginHorizontal: spacing.sm,
    fontSize: 12,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  emptyMessages: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.sm,
  },
  emptyText: {
    ...typography.subheading,
    color: colors.textSecondary,
  },
  emptySubtext: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
    backgroundColor: colors.background,
  },
  typingText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontStyle: 'italic',
    flex: 1,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 3,
  },
  typingDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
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
  scrollToBottomFab: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  inputWrapper: {
    backgroundColor: colors.background,
  },
  inputContainer: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
  },

  // Reaction Picker
  reactionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  reactionPicker: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  reactionOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionOptionEmoji: {
    fontSize: 28,
  },
});
