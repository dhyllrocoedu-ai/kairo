import { CollectionCard } from '@/components/CollectionCard';
import { GearItemCard } from '@/components/GearItemCard';
import { ProfilePostGrid } from '@/components/ProfilePostGrid';
import { ProfileSection } from '@/components/ProfileSection';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SettingRow } from '@/components/SettingRow';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { routes } from '@/lib/routes';
import {
  subscribeToFollowData,
  subscribeToGearProfile,
  subscribeToSavedPosts,
  subscribeToUserCollections,
  subscribeToUserPosts,
  toggleLikeCollection,
} from '@/lib/social';
import type { Collection, GearProfile, Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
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

const LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  fil: 'Filipino',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
};

const CURRENCY_MAP: Record<string, string> = {
  USD: '$ USD',
  EUR: '€ EUR',
  GBP: '£ GBP',
  PHP: '₱ PHP',
  JPY: '¥ JPY',
};

const PROVIDER_ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  google: 'logo-google',
  apple: 'logo-apple',
  facebook: 'logo-facebook',
  github: 'logo-github',
};

export default function ProfileScreen() {
  const { user, logout, firebaseReady, signInWithGoogle } = useAuth();
  const {
    profile,
    loading,
    updateProfile,
    updateNotifications,
    disconnectAccount,
    connectAccount,
  } = useUserProfile();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [userCollections, setUserCollections] = useState<Collection[]>([]);
  const [gearProfile, setGearProfile] = useState<GearProfile | null>(null);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [followData, setFollowData] = useState<{ followers: string[]; following: string[] }>({
    followers: [],
    following: [],
  });
  const [activeTab, setActiveTab] = useState<'posts' | 'collections' | 'gear' | 'saved'>('posts');

  // Subscribe to user's posts, collections, and gear
  useEffect(() => {
    if (!user?.uid || !firebaseReady) return;

    const unsubPosts = subscribeToUserPosts(user.uid, (posts) => {
      setUserPosts(posts);
    });

    const unsubCollections = subscribeToUserCollections(user.uid, (collections) => {
      setUserCollections(collections);
    });

    const unsubGear = subscribeToGearProfile(user.uid, (profile) => {
      setGearProfile(profile);
    });

    const unsubFollow = subscribeToFollowData(user.uid, (data) => {
      setFollowData(data);
    });

    const unsubSaved = subscribeToSavedPosts(user.uid, (posts) => {
      setSavedPosts(posts);
    });

    return () => {
      unsubPosts();
      unsubCollections();
      unsubGear();
      unsubFollow();
      unsubSaved();
    };
  }, [user?.uid, firebaseReady]);

  async function handlePickPhoto() {
    if (!user) return;

    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos to change your profile picture.');
      return;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    const uri = result.assets[0].uri;
    setUploadingPhoto(true);

    try {
      // For now, use the local URI directly (works in development)
      // In production, you'd upload to Firebase Storage or a CDN
      // and store the remote URL instead
      await updateProfile({ photoURL: uri });
      Alert.alert('Success', 'Profile photo updated!');
    } catch {
      Alert.alert('Error', 'Failed to update profile photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleTakePhoto() {
    if (!user) return;

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow camera access to take a profile picture.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    const uri = result.assets[0].uri;
    setUploadingPhoto(true);

    try {
      await updateProfile({ photoURL: uri });
      Alert.alert('Success', 'Profile photo updated!');
    } catch {
      Alert.alert('Error', 'Failed to update profile photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handlePhotoAction() {
    Alert.alert(
      'Change Profile Photo',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: handleTakePhoto },
        { text: 'Choose from Library', onPress: handlePickPhoto },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace(firebaseReady ? routes.login : routes.home);
        },
      },
    ]);
  }

  async function handleConnectGoogle() {
    try {
      await signInWithGoogle();
      if (user) {
        connectAccount({
          provider: 'google',
          connectedAt: Date.now(),
          email: user.email || '',
          displayName: user.displayName || '',
        });
      }
    } catch {
      // User cancelled or error
    }
  }

  async function handleDisconnectGoogle() {
    Alert.alert('Disconnect Google', 'Remove your Google account connection?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: () => disconnectAccount('google'),
      },
    ]);
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Profile" subtitle="Account and preferences" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const fullName = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(' ') || profile?.displayName || user?.displayName || 'User';

  const hasGoogleConnection = profile?.connectedAccounts?.some(
    (a) => a.provider === 'google',
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Profile" subtitle="Account and preferences" />

        {/* ─── 1. Identity & Public Details ─────────────────────── */}
        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.avatarContainer}>
              {profile?.photoURL || user?.photoURL ? (
                <Image
                  source={{ uri: profile?.photoURL || user?.photoURL || '' }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatar}>
                  <Ionicons name="person" size={40} color={colors.textSecondary} />
                </View>
              )}
              <Pressable
                style={[styles.avatarEdit, uploadingPhoto && styles.avatarEditDisabled]}
                onPress={handlePhotoAction}
                disabled={uploadingPhoto}
              >
                {uploadingPhoto ? (
                  <ActivityIndicator size="small" color={colors.text} />
                ) : (
                  <Ionicons name="camera" size={14} color={colors.text} />
                )}
              </Pressable>
            </View>

            <View style={styles.identityInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{fullName}</Text>
                {profile?.verificationStatus === 'verified' && (
                  <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
                )}
              </View>
              {profile?.username ? (
                <Text style={styles.username}>@{profile.username}</Text>
              ) : null}
              <Text style={styles.email}>
                {user?.email ?? (firebaseReady ? 'Not signed in' : 'Demo mode')}
              </Text>
              {profile?.bio ? (
                <Text style={styles.bio} numberOfLines={2}>
                  {profile.bio}
                </Text>
              ) : null}
            </View>

            <Pressable
              style={styles.editProfileButton}
              onPress={() => router.push('/(tabs)/edit-profile' as any)}
            >
              <Ionicons name="pencil" size={16} color={colors.primary} />
              <Text style={styles.editProfileText}>Edit</Text>
            </Pressable>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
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

        {!user && firebaseReady && (
          <Pressable style={styles.signInButton} onPress={() => router.push(routes.login)}>
            <Text style={styles.signInButtonText}>Sign in</Text>
          </Pressable>
        )}

        {user && (
          <>
            {/* ─── Profile Tabs ────────────────────────────────────── */}
            <View style={styles.tabBar}>
              <Pressable
                style={[styles.tab, activeTab === 'posts' && styles.tabActive]}
                onPress={() => setActiveTab('posts')}
              >
                <Ionicons
                  name="grid"
                  size={20}
                  color={activeTab === 'posts' ? colors.primary : colors.textMuted}
                />
              </Pressable>
              <Pressable
                style={[styles.tab, activeTab === 'collections' && styles.tabActive]}
                onPress={() => setActiveTab('collections')}
              >
                <Ionicons
                  name="albums"
                  size={20}
                  color={activeTab === 'collections' ? colors.primary : colors.textMuted}
                />
              </Pressable>
              <Pressable
                style={[styles.tab, activeTab === 'gear' && styles.tabActive]}
                onPress={() => setActiveTab('gear')}
              >
                <Ionicons
                  name="camera"
                  size={20}
                  color={activeTab === 'gear' ? colors.primary : colors.textMuted}
                />
              </Pressable>
              <Pressable
                style={[styles.tab, activeTab === 'saved' && styles.tabActive]}
                onPress={() => setActiveTab('saved')}
              >
                <Ionicons
                  name="bookmark"
                  size={20}
                  color={activeTab === 'saved' ? colors.primary : colors.textMuted}
                />
              </Pressable>
            </View>

            {/* ─── Tab Content ─────────────────────────────────────── */}
            {activeTab === 'posts' && <ProfilePostGrid posts={userPosts} />}

            {activeTab === 'collections' && (
              <View style={styles.tabContent}>
                {userCollections.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Ionicons name="albums-outline" size={48} color={colors.textMuted} />
                    <Text style={styles.emptyStateText}>No collections yet</Text>
                    <Text style={styles.emptyStateSubtext}>
                      Create collections to organize your best shots
                    </Text>
                  </View>
                ) : (
                  userCollections.map((col) => (
                    <CollectionCard
                      key={col.id}
                      collection={col}
                      isLiked={col.likedBy.includes(user?.uid || '')}
                      onLike={() => toggleLikeCollection(col.id, user?.uid || '')}
                        onPress={() => router.push(routes.collection(col.id))}
                    />
                  ))
                )}
              </View>
            )}

            {activeTab === 'gear' && (
              <View style={styles.tabContent}>
                {/* Gear Profile Header */}
                {gearProfile && (
                  <View style={styles.gearHeader}>
                    <View style={styles.gearInfo}>
                      {gearProfile.shootingStyle && (
                        <View style={styles.gearTag}>
                          <Ionicons name="camera" size={12} color={colors.accent} />
                          <Text style={styles.gearTagText}>{gearProfile.shootingStyle}</Text>
                        </View>
                      )}
                      {gearProfile.experienceLevel && (
                        <View style={styles.gearTag}>
                          <Ionicons name="star" size={12} color={colors.warning} />
                          <Text style={styles.gearTagText}>
                            {gearProfile.experienceLevel.charAt(0).toUpperCase() +
                              gearProfile.experienceLevel.slice(1)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                )}

                {/* Gear Items */}
                {!gearProfile || gearProfile.items.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
                    <Text style={styles.emptyStateText}>No gear listed</Text>
                    <Text style={styles.emptyStateSubtext}>
                      Share your camera kit with the community
                    </Text>
                    <Pressable
                      style={styles.addGearButton}
          onPress={() => router.push(routes.gearEdit)}
        >
          <Ionicons name="add" size={18} color="#FFF" />
          <Text style={styles.addGearButtonText}>Add Gear</Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    {gearProfile.items.map((item) => (
                      <GearItemCard
                        key={item.id}
                        item={item}
                        onPress={() => {
                          if (item.contentItemId) {
                            router.push(routes.detail(item.contentItemId));
                          }
                        }}
                      />
                    ))}
                    <Pressable
                      style={styles.addGearButtonSmall}
          onPress={() => router.push(routes.gearEdit)}
        >
          <Ionicons name="add-circle-outline" size={20} color={colors.accent} />
          <Text style={styles.addGearButtonSmallText}>Add more gear</Text>
                    </Pressable>
                  </>
                )}
              </View>
            )}

            {activeTab === 'saved' && (
              savedPosts.length === 0 ? (
                <View style={styles.savedEmpty}>
                  <Ionicons name="bookmark-outline" size={48} color={colors.textMuted} />
                  <Text style={styles.savedEmptyText}>No saved posts yet</Text>
                  <Text style={styles.gearEmptySubtext}>
                    Tap the bookmark icon on any post to save it here
                  </Text>
                </View>
              ) : (
                <ProfilePostGrid posts={savedPosts} userId={user?.uid} />
              )
            )}

            {/* ─── Separator ──────────────────────────────────────── */}
            <View style={styles.separator} />

            {/* ─── 2. Contact & Account Credentials ─────────────── */}
            <ProfileSection title="Contact & Security" icon="shield-checkmark">
              <SettingRow
                label="Email"
                statusText={profile?.emailVerified ? 'Verified' : 'Pending Verification'}
                statusColor={profile?.emailVerified ? colors.success : colors.warning}
                subtitle={user.email || ''}
                icon="mail"
                iconColor={profile?.emailVerified ? colors.success : colors.warning}
                badge={profile?.emailVerified ? 'Verified' : 'Pending'}
                badgeColor={profile?.emailVerified ? colors.success : colors.warning}
                showChevron={!profile?.emailVerified}
                onPress={
                  profile?.emailVerified
                    ? undefined
                    : () => router.push('/(auth)/verify-email' as any)
                }
                isFirst
              />
              <SettingRow
                label="Change Password"
                description="Update your account password"
                icon="key"
                iconColor={colors.accent}
                showChevron
                onPress={() => router.push('/(tabs)/change-password' as any)}
                isLast
              />
            </ProfileSection>

            {/* ─── 3. Preferences & App Settings ────────────────── */}
            <ProfileSection title="Preferences" icon="options">
              <SettingRow
                label="Theme"
                icon="moon"
                iconColor={colors.accent}
                value={
                  profile?.theme === 'system'
                    ? 'System Default'
                    : profile?.theme === 'dark'
                    ? 'Dark Mode'
                    : 'Light Mode'
                }
                showChevron
                onPress={() =>
                  updateProfile({
                    theme:
                      profile?.theme === 'dark'
                        ? 'light'
                        : profile?.theme === 'light'
                        ? 'system'
                        : 'dark',
                  })
                }
                isFirst
              />
              <SettingRow
                label="Language"
                icon="language"
                iconColor={colors.textMuted}
                value={LANGUAGE_MAP[profile?.language || 'en'] || 'English'}
                showChevron
                onPress={() => {
                  const langs = Object.keys(LANGUAGE_MAP);
                  const currentIdx = langs.indexOf(profile?.language || 'en');
                  const nextLang = langs[(currentIdx + 1) % langs.length];
                  updateProfile({ language: nextLang });
                }}
              />
              <SettingRow
                label="Date Format"
                icon="calendar"
                iconColor={colors.textMuted}
                value={profile?.dateFormat || 'DD/MM/YYYY'}
                showChevron
                onPress={() => {
                  const formats = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'] as const;
                  const currentIdx = formats.indexOf(profile?.dateFormat || 'DD/MM/YYYY');
                  updateProfile({ dateFormat: formats[(currentIdx + 1) % formats.length] });
                }}
              />
              <SettingRow
                label="Currency"
                icon="cash"
                iconColor={colors.success}
                value={CURRENCY_MAP[profile?.currency || 'USD'] || '$ USD'}
                showChevron
                onPress={() => {
                  const currencies = Object.keys(CURRENCY_MAP);
                  const currentIdx = currencies.indexOf(profile?.currency || 'USD');
                  updateProfile({ currency: currencies[(currentIdx + 1) % currencies.length] });
                }}
              />
              <SettingRow
                label="Metric Units"
                description="Use km, kg, °C instead of miles, lbs, °F"
                icon="speedometer"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.metricUnits ?? true}
                onToggleChange={(v) => updateProfile({ metricUnits: v })}
                isLast
              />
            </ProfileSection>

            {/* ─── 4. Privacy & Authorization Control ───────────── */}
            <ProfileSection title="Privacy & Sessions" icon="lock-closed">
              <SettingRow
                label="Profile Visibility"
                description={
                  profile?.visibility === 'public'
                    ? 'Anyone can see your profile'
                    : profile?.visibility === 'private'
                    ? 'Only approved followers'
                    : 'Hidden from everyone'
                }
                icon="eye"
                iconColor={colors.accent}
                value={
                  profile?.visibility === 'public'
                    ? 'Public'
                    : profile?.visibility === 'private'
                    ? 'Private'
                    : 'Hidden'
                }
                showChevron
                onPress={() => {
                  const modes = ['public', 'private', 'hidden'] as const;
                  const currentIdx = modes.indexOf(profile?.visibility || 'public');
                  updateProfile({ visibility: modes[(currentIdx + 1) % modes.length] });
                }}
                isFirst
              />
              <SettingRow
                label="Profile Discovery"
                description="Allow others to find you by email"
                icon="search"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.allowProfileDiscovery ?? true}
                onToggleChange={(v) => updateProfile({ allowProfileDiscovery: v })}
              />
              <SettingRow
                label="Activity Status"
                description="Show when you're active"
                icon="pulse"
                iconColor={colors.success}
                showToggle
                toggleValue={profile?.showActivityStatus ?? true}
                onToggleChange={(v) => updateProfile({ showActivityStatus: v })}
              />

              {/* OAuth Connections */}
              <View style={styles.subHeader}>
                <Text style={styles.subHeaderText}>Connected Accounts</Text>
              </View>
              {hasGoogleConnection ? (
                <SettingRow
                  label="Google"
                  description={
                    profile?.connectedAccounts?.find((a) => a.provider === 'google')?.email || ''
                  }
                  icon="logo-google"
                  iconColor="#DB4437"
                  badge="Connected"
                  badgeColor={colors.success}
                  showChevron
                  onPress={handleDisconnectGoogle}
                  isLast={!hasGoogleConnection}
                />
              ) : (
                <SettingRow
                  label="Google"
                  description="Connect your Google account"
                  icon="logo-google"
                  iconColor="#DB4437"
                  showChevron
                  onPress={handleConnectGoogle}
                  isLast
                />
              )}
            </ProfileSection>

            {/* ─── 5. Notifications Hub ─────────────────────────── */}
            <ProfileSection title="Notifications" icon="notifications">
              <SettingRow
                label="Push Notifications"
                description="Receive alerts on your device"
                icon="notifications"
                iconColor={colors.primary}
                showToggle
                toggleValue={profile?.notifications?.pushEnabled ?? true}
                onToggleChange={(v) => updateNotifications({ pushEnabled: v })}
                isFirst
              />
              <SettingRow
                label="Email Digests"
                description="Weekly summary via email"
                icon="mail"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.notifications?.emailDigests ?? false}
                onToggleChange={(v) => updateNotifications({ emailDigests: v })}
              />
              <SettingRow
                label="SMS Alerts"
                description="Critical alerts via text message"
                icon="chatbubbles"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.notifications?.smsAlerts ?? false}
                onToggleChange={(v) => updateNotifications({ smsAlerts: v })}
              />

              <View style={styles.subHeader}>
                <Text style={styles.subHeaderText}>Notification Topics</Text>
              </View>
              <SettingRow
                label="Marketing Updates"
                icon="megaphone"
                iconColor={colors.warning}
                showToggle
                toggleValue={profile?.notifications?.marketingUpdates ?? false}
                onToggleChange={(v) => updateNotifications({ marketingUpdates: v })}
              />
              <SettingRow
                label="Transactional Alerts"
                icon="receipt"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.notifications?.transactionalAlerts ?? true}
                onToggleChange={(v) => updateNotifications({ transactionalAlerts: v })}
              />
              <SettingRow
                label="Security Alerts"
                icon="shield"
                iconColor={colors.success}
                showToggle
                toggleValue={profile?.notifications?.securityAlerts ?? true}
                onToggleChange={(v) => updateNotifications({ securityAlerts: v })}
              />
              <SettingRow
                label="Content Updates"
                icon="book"
                iconColor={colors.accent}
                showToggle
                toggleValue={profile?.notifications?.contentUpdates ?? true}
                onToggleChange={(v) => updateNotifications({ contentUpdates: v })}
              />
              <SettingRow
                label="Community"
                icon="people"
                iconColor={colors.textMuted}
                showToggle
                toggleValue={profile?.notifications?.communityNotifications ?? false}
                onToggleChange={(v) => updateNotifications({ communityNotifications: v })}
                isLast
              />
            </ProfileSection>

            {/* ─── Support & Admin ──────────────────────────────── */}
            <ProfileSection title="Support" icon="help-circle">
              <SettingRow
                label="Send Feedback"
                description="Share your thoughts or report issues"
                icon="chatbubbles"
                iconColor={colors.primary}
                showChevron
                onPress={() => router.push('/feedback' as any)}
                isFirst
              />
              {(profile?.role === 'admin' || profile?.role === 'moderator') && (
                <SettingRow
                  label="Admin Panel"
                  description="Manage reports, feedback, and users"
                  icon="shield-checkmark"
                  iconColor={colors.success}
                  showChevron
                  onPress={() => router.push('/admin' as any)}
                  isLast
                />
              )}
              {!(profile?.role === 'admin' || profile?.role === 'moderator') && (
                <SettingRow
                  label="Help Center"
                  description="FAQs and support resources"
                  icon="book"
                  iconColor={colors.accent}
                  showChevron
                  onPress={() => router.push('/help' as any)}
                  isLast
                />
              )}
            </ProfileSection>

            {/* ─── Sign Out ─────────────────────────────────────── */}
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={colors.primary} />
              <Text style={styles.logoutText}>Sign out</Text>
            </Pressable>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Kairo v1.0</Text>
        </View>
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
    flexDirection: 'column',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarEdit: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  avatarEditDisabled: {
    opacity: 0.5,
  },
  identityInfo: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: { ...typography.heading, color: colors.text, fontSize: 20 },
  username: { ...typography.caption, color: colors.accent, marginTop: 2 },
  email: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  bio: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xs },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  editProfileText: { ...typography.label, color: colors.primary },

  // Sign In Button
  signInButton: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  signInButtonText: { ...typography.subheading, color: '#FFF' },

  // Sub Headers
  subHeader: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceElevated,
  },
  subHeaderText: { ...typography.label, color: colors.textMuted, textTransform: 'uppercase' },

  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  logoutText: { color: colors.primary, fontWeight: '600', fontSize: 16 },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl * 2,
    marginTop: spacing.md,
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

  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.surfaceElevated,
  },

  // Tab Content
  tabContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
  },
  emptyStateText: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyStateSubtext: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },

  // Gear Profile
  gearHeader: {
    marginBottom: spacing.md,
  },
  gearInfo: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  gearTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gearTagText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },

  // Add Gear Buttons
  addGearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.lg,
  },
  addGearButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  addGearButtonSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  addGearButtonSmallText: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 14,
  },

  // Saved Empty State
  savedEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
  },
  savedEmptyText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },

  // Separator
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  footerText: { ...typography.caption, color: colors.textMuted },
});
