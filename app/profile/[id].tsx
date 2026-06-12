import { ProfilePostGrid } from '@/components/ProfilePostGrid';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { blockUser, followUser, subscribeToBlockedUsers, subscribeToFollowData, subscribeToUserPosts, unblockUser, unfollowUser } from '@/lib/social';
import { getOrCreateDirectChat } from '@/lib/firestore';
import { routes } from '@/lib/routes';
import type { ChatParticipantDetails } from '@/types';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, firebaseReady } = useAuth();
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [followData, setFollowData] = useState<{ followers: string[]; following: string[] }>({
    followers: [],
    following: [],
  });
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  // Get user profile data from Firestore
  const [profileData, setProfileData] = useState<{
    displayName: string;
    photoURL?: string;
    bio?: string;
    username?: string;
  } | null>(null);

  useEffect(() => {
    if (!id || !firebaseReady) return;

    // Fetch user profile
    const fetchProfile = async () => {
      try {
        const { getDoc, doc, getFirestore } = await import('firebase/firestore');
        const db = getFirestore();
        const userRef = doc(db, 'users', id);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setProfileData(snap.data() as any);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

    // Subscribe to user posts
    const unsubPosts = subscribeToUserPosts(id, (posts) => {
      setUserPosts(posts);
    });

    // Subscribe to follow data
    const unsubFollow = subscribeToFollowData(id, (data) => {
      setFollowData(data);
    });

    // Check if current user is following or has blocked this user
    if (user?.uid) {
      const unsubMyFollow = subscribeToFollowData(user.uid, (myData) => {
        setFollowing(myData.following.includes(id));
      });
      const unsubBlocked = subscribeToBlockedUsers(user.uid, (blocked) => {
        setIsBlocked(blocked.includes(id));
      });
      return () => {
        unsubPosts();
        unsubFollow();
        unsubMyFollow();
        unsubBlocked();
      };
    }

    return () => {
      unsubPosts();
      unsubFollow();
    };
  }, [id, firebaseReady, user?.uid]);

  const handleMessage = useCallback(async () => {
    if (!user?.uid || !id || !profileData) return;
    setProcessing(true);
    try {
      const currentDetails: ChatParticipantDetails = {
        uid: user.uid,
        displayName: user.displayName || 'User',
        photoURL: user.photoURL || undefined,
        email: user.email || undefined,
      };
      const otherDetails: ChatParticipantDetails = {
        uid: id,
        displayName: profileData.displayName || 'User',
        photoURL: profileData.photoURL,
      };
      const chatId = await getOrCreateDirectChat(user.uid, id, otherDetails, currentDetails);
      router.replace(routes.chat(chatId));
    } catch (error) {
      console.error('Failed to open chat:', error);
      Alert.alert('Error', 'Failed to start conversation.');
    } finally {
      setProcessing(false);
    }
  }, [user?.uid, id, profileData]);

  const handleFollow = useCallback(async () => {
    if (!user?.uid || !id || processing) return;

    setProcessing(true);
    try {
      if (following) {
        await unfollowUser(user.uid, id);
      } else {
        await followUser(
          user.uid,
          id,
          user.displayName || 'Anonymous',
          user.photoURL || undefined,
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update follow status.');
    } finally {
      setProcessing(false);
    }
  }, [user?.uid, id, following, processing]);

  const handleBlock = useCallback(async () => {
    if (!user?.uid || !id || processing) return;

    if (isBlocked) {
      setProcessing(true);
      try {
        await unblockUser(user.uid, id);
      } catch (error) {
        Alert.alert('Error', 'Failed to unblock user.');
      } finally {
        setProcessing(false);
      }
    } else {
      const name = profileData?.displayName || 'this user';
      Alert.alert('Block User', `Are you sure you want to block ${name}? They will not be able to see your posts or send you messages.`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            setProcessing(true);
            try {
              await blockUser(user.uid, id);
            } catch (error) {
              Alert.alert('Error', 'Failed to block user.');
            } finally {
              setProcessing(false);
            }
          },
        },
      ]);
    }
  }, [user?.uid, id, isBlocked, processing, profileData?.displayName]);

  const isOwnProfile = user?.uid === id;

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Profile" showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const displayName = profileData?.displayName || 'User';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ScreenHeader title={displayName} showBack />

        {/* Profile Header */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {profileData?.photoURL ? (
              <Image source={{ uri: profileData.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={40} color={colors.textSecondary} />
              </View>
            )}
          </View>

          <View style={styles.infoSection}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{displayName}</Text>
            </View>
            {profileData?.username && (
              <Text style={styles.username}>@{profileData.username}</Text>
            )}
            {profileData?.bio && (
              <Text style={styles.bio} numberOfLines={3}>
                {profileData.bio}
              </Text>
            )}
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userPosts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{followData.followers.length}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{followData.following.length}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* Follow/Message/Block Buttons */}
        {!isOwnProfile && user && (
          <View style={styles.actionRow}>
            <Pressable
              style={[styles.actionButton, following && styles.actionButtonFollowing]}
              onPress={handleFollow}
              disabled={processing}
            >
              <Text style={[styles.actionButtonText, following && styles.actionButtonTextFollowing]}>
                {processing ? '...' : following ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
            <Pressable
              style={styles.actionButtonSecondary}
              onPress={handleMessage}
              disabled={processing}
            >
              <Text style={styles.actionButtonSecondaryText}>Message</Text>
            </Pressable>
            <Pressable
              style={[styles.blockButton, isBlocked && styles.blockButtonActive]}
              onPress={handleBlock}
              disabled={processing}
            >
              <Ionicons
                name={isBlocked ? 'shield' : 'shield-outline'}
                size={18}
                color={isBlocked ? '#FFF' : colors.textSecondary}
              />
            </Pressable>
          </View>
        )}

        {/* Post Grid */}
        <View style={styles.sectionHeader}>
          <Ionicons name="grid" size={18} color={colors.textMuted} />
          <Text style={styles.sectionHeaderText}>Posts</Text>
        </View>
        <ProfilePostGrid posts={userPosts} userId={id} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    paddingBottom: spacing.xl * 3,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xl * 3,
  },

  // Profile Card
  profileCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  infoSection: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: { ...typography.heading, color: colors.text, fontSize: 22 },
  username: { ...typography.caption, color: colors.accent, marginTop: 4 },
  bio: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl * 2,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    ...typography.heading,
    color: colors.text,
    fontSize: 20,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },

  // Action Buttons
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  actionButtonFollowing: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    ...typography.subheading,
    color: '#FFF',
    fontSize: 15,
  },
  actionButtonTextFollowing: {
    color: colors.text,
  },
  actionButtonSecondary: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonSecondaryText: {
    ...typography.subheading,
    color: colors.text,
    fontSize: 15,
  },
  blockButton: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  blockButtonActive: {
    backgroundColor: '#E74C3C',
    borderColor: '#E74C3C',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionHeaderText: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
});