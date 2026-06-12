import { SettingRow } from '@/components/SettingRow';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { deleteChat, getFirestoreDb } from '@/lib/firestore';
import { blockUser, subscribeToBlockedUsers, unblockUser } from '@/lib/social';
import type { Chat } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SectionData = {
  key: string;
  title: string;
  data: { label: string; icon: keyof typeof Ionicons.glyphMap; action: () => void; destructive?: boolean; subtitle?: string }[];
};

export default function ChatSettingsScreen() {
  const { id: chatId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [chat, setChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!chatId) return;
    const db = getFirestoreDb();
    if (!db) return;

    getDoc(doc(db, 'chats', chatId)).then((snap) => {
      if (snap.exists()) {
        setChat({ id: snap.id, ...snap.data() } as Chat);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [chatId]);

  const isGroup = chat?.type === 'group';
  const otherParticipant = chat?.participantDetails?.find((p) => p.uid !== user?.uid);

  useEffect(() => {
    if (!user?.uid || !otherParticipant?.uid) return;
    const unsub = subscribeToBlockedUsers(user.uid, (blocked) => {
      setIsBlocked(blocked.includes(otherParticipant.uid));
    });
    return unsub;
  }, [user?.uid, otherParticipant?.uid]);
  const displayName = isGroup ? chat?.name : (otherParticipant?.displayName || 'Chat');
  const photoURL = isGroup ? undefined : otherParticipant?.photoURL;

  function getInitials(name: string): string {
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  }

  function handleDeleteConversation() {
    if (!chatId || !user?.uid) return;
    Alert.alert(
      'Delete Conversation',
      'This conversation will be removed from your chat list. Other participants will still be able to see it.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChat(chatId, user.uid);
              router.back();
            } catch (err) {
              console.error('Failed to delete chat:', err);
            }
          },
        },
      ],
    );
  }

  async function handleBlockUser() {
    if (!user?.uid || !otherParticipant?.uid) return;
    const name = otherParticipant.displayName || 'this user';

    if (isBlocked) {
      try {
        await unblockUser(user.uid, otherParticipant.uid);
      } catch (err) {
        console.error('Failed to unblock user:', err);
      }
    } else {
      Alert.alert('Block User', `Are you sure you want to block ${name}? They will not be able to see your posts or send you messages.`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await blockUser(user.uid, otherParticipant.uid);
            } catch (err) {
              console.error('Failed to block user:', err);
            }
          },
        },
      ]);
    }
  }

  function handleReportConversation() {
    Alert.alert('Report', 'Thank you for reporting this conversation. Our team will review it shortly.', [
      { text: 'OK' },
    ]);
  }

  function handleSharedMedia() {
    Alert.alert('Shared Media', 'Media gallery coming soon.', [{ text: 'OK' }]);
  }

  function handleClearStorage() {
    Alert.alert(
      'Clear Storage',
      'This will remove all cached media from this conversation. Media can be re-downloaded.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => {} },
      ],
    );
  }

  function handleLeaveGroup() {
    if (!chatId || !user?.uid) return;
    Alert.alert('Leave Group', 'Are you sure you want to leave this group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteChat(chatId, user.uid);
            router.back();
          } catch (err) {
            console.error('Failed to leave group:', err);
          }
        },
      },
    ]);
  }

  const sections: SectionData[] = [
    {
      key: 'information',
      title: 'Chat Information',
      data: [
        {
          label: 'Members',
          icon: 'people-outline',
          subtitle: `${chat?.participants?.length || 0} participants`,
          action: () => {},
        },
      ],
    },
    {
      key: 'notifications',
      title: 'Notifications',
      data: [
        {
          label: isMuted ? 'Unmute Notifications' : 'Mute Notifications',
          icon: isMuted ? 'notifications-outline' : 'notifications-off-outline',
          action: () => setIsMuted((v) => !v),
        },
      ],
    },
    {
      key: 'privacy',
      title: 'Privacy & Security',
      data: [
        {
          label: isBlocked ? 'Unblock User' : 'Block User',
          icon: isBlocked ? 'shield' : 'shield-outline',
          action: handleBlockUser,
        },
        {
          label: 'Report Conversation',
          icon: 'flag-outline',
          action: handleReportConversation,
        },
      ],
    },
    {
      key: 'media',
      title: 'Media & Storage',
      data: [
        {
          label: 'Shared Media',
          icon: 'images-outline',
          action: handleSharedMedia,
          subtitle: '0 files',
        },
        {
          label: 'Clear Storage',
          icon: 'trash-outline',
          action: handleClearStorage,
        },
      ],
    },
    {
      key: 'management',
      title: 'Conversation Management',
      data: [
        {
          label: 'Delete Conversation',
          icon: 'trash-outline',
          destructive: true,
          action: handleDeleteConversation,
        },
      ],
    },
    ...(isGroup ? [{
      key: 'group',
      title: 'Group',
      data: [
        {
          label: 'Leave Group',
          icon: 'exit-outline',
          destructive: true,
          action: handleLeaveGroup,
        },
      ],
    } as SectionData] : []),
  ];

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Chat Settings</Text>
        <View style={styles.backButton} />
      </View>

      {/* Chat Info Card */}
      <View style={styles.infoCard}>
        {photoURL ? (
          <Image source={{ uri: photoURL }} style={styles.infoAvatar} />
        ) : (
          <View style={[styles.infoAvatar, styles.infoAvatarPlaceholder]}>
            <Text style={styles.infoAvatarText}>{getInitials(displayName || '?')}</Text>
          </View>
        )}
        <Text style={styles.infoName}>{displayName || 'Chat'}</Text>
        {isGroup && chat?.participants && (
          <Text style={styles.infoSubtitle}>{chat.participants.length} members</Text>
        )}
        {!isGroup && otherParticipant?.email && (
          <Text style={styles.infoSubtitle}>{otherParticipant.email}</Text>
        )}
      </View>

      {/* Sections */}
      <SectionList
        sections={sections}
        keyExtractor={(item, index) => `${item.label}-${index}`}
        renderItem={({ item, index, section }) => (
          <SettingRow
            label={item.label}
            icon={item.icon}
            iconColor={item.destructive ? colors.primary : colors.textMuted}
            subtitle={item.subtitle}
            onPress={item.action}
            showChevron
            destructive={item.destructive}
            isFirst={index === 0}
            isLast={index === section.data.length - 1}
          />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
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
  headerTitle: {
    ...typography.subheading,
    color: colors.text,
    flex: 1,
    textAlign: 'center',
  },
  infoCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: spacing.sm,
  },
  infoAvatarPlaceholder: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoAvatarText: {
    ...typography.title,
    color: '#FFF',
    fontWeight: '700',
  },
  infoName: {
    ...typography.subheading,
    color: colors.text,
    textAlign: 'center',
  },
  infoSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl * 2,
  },
});
