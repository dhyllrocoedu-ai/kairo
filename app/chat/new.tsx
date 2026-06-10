import { AuthTextField } from '@/components/AuthTextField';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createGroupChat, getOrCreateDirectChat, searchUsers } from '@/lib/firestore';
import { routes } from '@/lib/routes';
import type { ChatParticipantDetails, UserSearchResult } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function NewChatScreen() {
  const { user } = useAuth();
  const [mode, setMode] = useState<'chat' | 'group'>('chat');
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);

  // Group creation state
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<UserSearchResult[]>([]);

  async function handleSearch() {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    setSearching(true);
    try {
      const found = await searchUsers(searchTerm.trim());
      // Filter out current user
      setResults(found.filter((u) => u.uid !== user?.uid));
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  function handleSelectUser(selectedUser: UserSearchResult) {
    if (mode === 'group') {
      // Add to selected members for group
      if (!selectedMembers.find((m) => m.uid === selectedUser.uid)) {
        setSelectedMembers((prev) => [...prev, selectedUser]);
        setSearchTerm('');
        setResults([]);
      }
    } else {
      // Direct chat - create immediately
      createDirectChat(selectedUser);
    }
  }

  async function createDirectChat(selectedUser: UserSearchResult) {
    if (!user?.uid || !user.email) return;

    setCreating(true);
    try {
      const currentDetails: ChatParticipantDetails = {
        uid: user.uid,
        displayName: user.displayName || user.email || 'User',
        photoURL: user.photoURL || undefined,
        email: user.email,
      };

      const otherDetails: ChatParticipantDetails = {
        uid: selectedUser.uid,
        displayName: selectedUser.displayName || selectedUser.email,
        photoURL: selectedUser.photoURL,
        email: selectedUser.email,
      };

      const chatId = await getOrCreateDirectChat(
        user.uid,
        selectedUser.uid,
        otherDetails,
        currentDetails,
      );

      router.replace(routes.chat(chatId));
    } catch (error) {
      console.error('Failed to create chat:', error);
      Alert.alert('Error', 'Failed to start conversation. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  function handleRemoveMember(memberUid: string) {
    setSelectedMembers((prev) => prev.filter((m) => m.uid !== memberUid));
  }

  async function handleCreateGroup() {
    if (!user) return;

    if (!groupName.trim()) {
      Alert.alert('Group Name Required', 'Please enter a name for your group.');
      return;
    }

    if (selectedMembers.length === 0) {
      Alert.alert('Members Required', 'Please add at least one member to your group.');
      return;
    }

    setCreating(true);
    try {
      const memberUids = selectedMembers.map((m) => m.uid);
      const participantDetails: ChatParticipantDetails[] = selectedMembers.map((m) => ({
        uid: m.uid,
        displayName: m.displayName || m.email,
        photoURL: m.photoURL,
        email: m.email,
      }));

      const chatId = await createGroupChat(user.uid, groupName.trim(), memberUids, participantDetails);
      router.replace(`/chat/${chatId}`);
    } catch (error) {
      console.error('Failed to create group:', error);
      Alert.alert('Error', 'Failed to create group. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>New Chat</Text>
          <View style={styles.backButton} />
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorText}>You must be signed in to start a chat.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {mode === 'chat' ? 'New Chat' : 'Create Group'}
        </Text>
        <View style={styles.backButton} />
      </View>

      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        <Pressable
          style={[styles.modeButton, mode === 'chat' && styles.modeButtonActive]}
          onPress={() => {
            setMode('chat');
            setSelectedMembers([]);
            setGroupName('');
            setGroupDescription('');
          }}
        >
          <Ionicons
            name="chatbubble-outline"
            size={18}
            color={mode === 'chat' ? '#FFF' : colors.textSecondary}
          />
          <Text
            style={[styles.modeButtonText, mode === 'chat' && styles.modeButtonTextActive]}
          >
            New Chat
          </Text>
        </Pressable>
        <Pressable
          style={[styles.modeButton, mode === 'group' && styles.modeButtonActive]}
          onPress={() => setMode('group')}
        >
          <Ionicons
            name="people-outline"
            size={18}
            color={mode === 'group' ? '#FFF' : colors.textSecondary}
          />
          <Text
            style={[styles.modeButtonText, mode === 'group' && styles.modeButtonTextActive]}
          >
            Create Group
          </Text>
        </Pressable>
      </View>

      {/* Group Form (only shown in group mode) */}
      {mode === 'group' && (
        <View style={styles.groupForm}>
          <AuthTextField
            label="Group Name"
            value={groupName}
            onChangeText={setGroupName}
            placeholder="Enter group name"
          />
          <AuthTextField
            label="Description (Optional)"
            value={groupDescription}
            onChangeText={setGroupDescription}
            placeholder="What's this group about?"
            multiline
          />

          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <View style={styles.selectedMembersContainer}>
              <Text style={styles.selectedMembersLabel}>
                Selected Members ({selectedMembers.length})
              </Text>
              <View style={styles.selectedMembersList}>
                {selectedMembers.map((member) => (
                  <View key={member.uid} style={styles.memberChip}>
                    <Text style={styles.memberChipText}>
                      {member.displayName || member.email}
                    </Text>
                    <Pressable
                      onPress={() => handleRemoveMember(member.uid)}
                      style={styles.memberRemoveButton}
                    >
                      <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <AuthTextField
          label={mode === 'group' ? 'Add Members' : 'Search users'}
          value={searchTerm}
          onChangeText={setSearchTerm}
          onSubmitEditing={handleSearch}
          placeholder="Enter name or email"
          returnKeyType="search"
        />
        <Pressable
          style={[styles.searchButton, searching && styles.buttonDisabled]}
          onPress={handleSearch}
          disabled={searching}
        >
          {searching ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="search" size={20} color="#FFF" />
          )}
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      {/* Results / Create Button */}
      {results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.uid}
          renderItem={({ item }) => {
            const isSelected = selectedMembers.some((m) => m.uid === item.uid);
            return (
              <Pressable
                style={[styles.userItem, isSelected && styles.userItemSelected]}
                onPress={() => handleSelectUser(item)}
                disabled={creating}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getInitials(item.displayName || item.email)}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {item.displayName || 'User'}
                  </Text>
                  <Text style={styles.userEmail} numberOfLines={1}>
                    {item.email}
                  </Text>
                </View>
                {isSelected ? (
                  <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                ) : (
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                )}
              </Pressable>
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      ) : searchTerm.trim().length > 0 && !searching ? (
        <View style={styles.centered}>
          <Ionicons name="person-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>No users found</Text>
          <Text style={styles.emptySubtext}>
            Try searching with a different name or email.
          </Text>
        </View>
      ) : (
        <View style={styles.centered}>
          <Ionicons name="search-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>Search for users</Text>
          <Text style={styles.emptySubtext}>
            {mode === 'group'
              ? 'Search and add members to your group.'
              : 'Enter a name or email to find someone to chat with.'}
          </Text>
        </View>
      )}

      {/* Create Group Button */}
      {mode === 'group' && selectedMembers.length > 0 && (
        <View style={styles.createGroupButtonContainer}>
          <Pressable
            style={[styles.createGroupButton, creating && styles.buttonDisabled]}
            onPress={handleCreateGroup}
            disabled={creating}
          >
            {creating ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <>
                <Ionicons name="people" size={20} color="#FFF" />
                <Text style={styles.createGroupButtonText}>
                  Create Group ({selectedMembers.length})
                </Text>
              </>
            )}
          </Pressable>
        </View>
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
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  searchButtonText: {
    ...typography.subheading,
    color: '#FFF',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.subheading,
    color: '#FFF',
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    ...typography.subheading,
    color: colors.text,
  },
  userEmail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + 48 + spacing.md,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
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
  },
  errorText: {
    ...typography.body,
    color: colors.primary,
    textAlign: 'center',
  },

  // Mode Toggle
  modeToggle: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeButtonText: {
    ...typography.label,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  modeButtonTextActive: {
    color: '#FFF',
  },

  // Group Form
  groupForm: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  selectedMembersContainer: {
    marginTop: spacing.xs,
  },
  selectedMembersLabel: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  selectedMembersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  memberChipText: {
    ...typography.caption,
    color: colors.text,
    fontSize: 12,
  },
  memberRemoveButton: {
    padding: 2,
  },

  // Create Group Button
  createGroupButtonContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  createGroupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  createGroupButtonText: {
    ...typography.subheading,
    color: '#FFF',
    fontWeight: '600',
  },

  // Selected state
  userItemSelected: {
    backgroundColor: colors.primary + '10',
  },
});
