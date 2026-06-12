import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createGroupChat, searchUsers } from '@/lib/firestore';
import { routes } from '@/lib/routes';
import type { UserSearchResult } from '@/lib/firestore';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NewGroupChatScreen() {
  const { user } = useAuth();

  const [groupName, setGroupName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<UserSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);

  const memberUids = selectedMembers.map((m) => m.uid);

  async function handleSearch(term: string) {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const results = await searchUsers(term.trim());
      // Filter out self and already selected members
      const filtered = results.filter(
        (r) => r.uid !== user?.uid && !memberUids.includes(r.uid),
      );
      setSearchResults(filtered);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  function toggleMember(member: UserSearchResult) {
    if (memberUids.includes(member.uid)) {
      setSelectedMembers((prev) => prev.filter((m) => m.uid !== member.uid));
    } else {
      setSelectedMembers((prev) => [...prev, member]);
    }
    setSearchTerm('');
    setSearchResults([]);
  }

  async function handleCreateGroup() {
    if (!user || !groupName.trim() || selectedMembers.length === 0) return;

    setCreating(true);
    try {
      const participantDetails = selectedMembers.map((m) => ({
        uid: m.uid,
        displayName: m.displayName,
        photoURL: m.photoURL,
      }));

      const allUids = [user.uid, ...selectedMembers.map((m) => m.uid)];
      const allDetails = [
        { uid: user.uid, displayName: user.displayName || 'Me', photoURL: user.photoURL || '' },
        ...participantDetails,
      ];

      const chatId = await createGroupChat(
        user.uid,
        groupName.trim(),
        allUids,
        allDetails,
      );

      router.replace(routes.chat(chatId));
    } catch (error) {
      Alert.alert('Error', 'Failed to create group chat.');
    } finally {
      setCreating(false);
    }
  }

  const isValid = groupName.trim().length > 0 && selectedMembers.length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="New Group" showBack />

      <View style={styles.content}>
        {/* Group name */}
        <View style={styles.section}>
          <Text style={styles.label}>Group Name</Text>
          <TextInput
            style={styles.input}
            value={groupName}
            onChangeText={setGroupName}
            placeholder="e.g. Photography Club"
            placeholderTextColor={colors.textMuted}
            maxLength={50}
          />
        </View>

        {/* Add members */}
        <View style={styles.section}>
          <Text style={styles.label}>Add Members</Text>
          <View style={styles.searchRow}>
            <Ionicons name="search" size={20} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={searchTerm}
              onChangeText={handleSearch}
              placeholder="Search by name or email..."
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchTerm.length > 0 && (
              <Pressable onPress={() => { setSearchTerm(''); setSearchResults([]); }}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Selected members chips */}
        {selectedMembers.length > 0 && (
          <View style={styles.chipsContainer}>
            <FlatList
              horizontal
              data={selectedMembers}
              keyExtractor={(item) => item.uid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
              renderItem={({ item }) => (
                <View style={styles.chip}>
                  <Text style={styles.chipText} numberOfLines={1}>
                    {item.displayName || item.email}
                  </Text>
                  <Pressable onPress={() => toggleMember(item)} hitSlop={8}>
                    <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                  </Pressable>
                </View>
              )}
            />
          </View>
        )}

        {/* Search results */}
        {searchTerm.length > 0 && (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.uid}
            contentContainerStyle={styles.resultsList}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              searching ? (
                <View style={styles.searchingContainer}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : (
                <View style={styles.searchingContainer}>
                  <Text style={styles.noResultsText}>No users found</Text>
                </View>
              )
            }
            renderItem={({ item }) => (
              <Pressable style={styles.userRow} onPress={() => toggleMember(item)}>
                {item.photoURL ? (
                  <Image source={{ uri: item.photoURL }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={20} color={colors.textMuted} />
                  </View>
                )}
                <View style={styles.userInfo}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {item.displayName || 'Unknown'}
                  </Text>
                  <Text style={styles.userEmail} numberOfLines={1}>
                    {item.email}
                  </Text>
                </View>
                {memberUids.includes(item.uid) ? (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                ) : (
                  <Ionicons name="add-circle-outline" size={24} color={colors.textMuted} />
                )}
              </Pressable>
            )}
          />
        )}
      </View>

      {/* Create button */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.createButton, !isValid && styles.createButtonDisabled]}
          onPress={handleCreateGroup}
          disabled={!isValid || creating}
        >
          {creating ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.createButtonText}>Create Group</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.xs,
  },
  chipsContainer: {
    marginBottom: spacing.md,
  },
  chipsRow: {
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary + '20',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    maxWidth: 120,
  },
  resultsList: {
    paddingBottom: spacing.xl,
  },
  searchingContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  noResultsText: {
    ...typography.body,
    color: colors.textMuted,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  userEmail: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  createButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    ...typography.subheading,
    color: colors.text,
  },
});
