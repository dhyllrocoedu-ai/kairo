import { ChatListItem } from '@/components/ChatListItem';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { deleteChat, getFirestoreDb } from '@/lib/firestore';
import { routes } from '@/lib/routes';
import type { Chat } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MessagesScreen() {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === 'android';

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const db = getFirestoreDb();
    if (!db) {
      setLoading(false);
      return;
    }

    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('participants', 'array-contains', user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let chatList: Chat[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Chat[];

        // Filter out chats soft-deleted by current user
        chatList = chatList.filter((chat) => !chat.deletedFor?.includes(user.uid));

        // Sort by updatedAt (most recent first)
        chatList.sort((a, b) => b.updatedAt - a.updatedAt);
        setChats(chatList);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading chats:', error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.uid]);

  function handleChatPress(chatId: string) {
    router.push(routes.chat(chatId));
  }

  function handleChatLongPress(chatId: string) {
    if (!user?.uid) return;
    Alert.alert(
      'Delete Conversation',
      'Are you sure you want to delete this conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChat(chatId, user.uid);
            } catch (err) {
              console.error('Failed to delete chat:', err);
            }
          },
        },
      ],
    );
  }

  const [showNewChatOptions, setShowNewChatOptions] = useState(false);

  function handleNewChat() {
    setShowNewChatOptions(true);
  }

  function handleCreateDirectChat() {
    setShowNewChatOptions(false);
    router.push(routes.newChat);
  }

  function handleCreateGroup() {
    setShowNewChatOptions(false);
    // TODO: Navigate to group creation screen when implemented
    Alert.alert('Coming Soon', 'Group chat creation will be available soon!');
  }

  function handleOpenAiChat() {
    setShowNewChatOptions(false);
    router.push('/chat/ai' as any);
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Messages" />
        <EmptyState
          icon="chatbubbles-outline"
          title="Sign in to chat"
          message="You need to be signed in to send and receive messages."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Pressable style={styles.newChatButton} onPress={handleNewChat}>
          <Ionicons name="create-outline" size={24} color={colors.primary} />
        </Pressable>
      </View>

      {/* New Chat Options Modal */}
      <Modal
        visible={showNewChatOptions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNewChatOptions(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowNewChatOptions(false)}
        >
          <View style={styles.modalContent}>
            <Pressable
              style={styles.modalOption}
              onPress={handleCreateDirectChat}
            >
              <Ionicons name="chatbubble-outline" size={22} color={colors.primary} />
              <Text style={styles.modalOptionText}>New Chat</Text>
            </Pressable>
            <View style={styles.modalDivider} />
            <Pressable
              style={styles.modalOption}
              onPress={handleCreateGroup}
            >
              <Ionicons name="people-outline" size={22} color={colors.primary} />
              <Text style={styles.modalOptionText}>Create Group</Text>
            </Pressable>
            <View style={styles.modalDivider} />
            <Pressable
              style={styles.modalOption}
              onPress={handleOpenAiChat}
            >
              <Ionicons name="sparkles" size={22} color={colors.accent} />
              <Text style={styles.modalOptionText}>Kairo AI Assistant</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : chats.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="No conversations yet"
          message="Start a new conversation by tapping the + button above."
        />
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatListItem
              chat={item}
              currentUid={user.uid}
              onPress={() => handleChatPress(item.id)}
              onLongPress={() => handleChatLongPress(item.id)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: isAndroid ? Math.max(insets.bottom + spacing.xl, spacing.xl * 2) : spacing.xl * 2 }
          ]}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  newChatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + 52 + spacing.md,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: spacing.xl * 2,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  modalOptionText: {
    ...typography.subheading,
    color: colors.text,
  },
  modalDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
});
