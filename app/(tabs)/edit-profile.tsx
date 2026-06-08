import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditProfileScreen() {
  const { user } = useAuth();
  const { profile, updateProfile, loading } = useUserProfile();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function handlePickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    setUploadingPhoto(true);
    try {
      await updateProfile({ photoURL: result.assets[0].uri });
    } catch {
      Alert.alert('Error', 'Failed to update photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow camera access.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    setUploadingPhoto(true);
    try {
      await updateProfile({ photoURL: result.assets[0].uri });
    } catch {
      Alert.alert('Error', 'Failed to update photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleChangePhoto() {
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

  async function handleSave() {
    if (!user) return;

    // Validate phone if provided
    if (phone.trim()) {
      const phoneRegex = /^[\+]?[\d\s\-\(\)]{7,15}$/;
      if (!phoneRegex.test(phone.trim())) {
        Alert.alert('Error', 'Please enter a valid phone number.');
        return;
      }
    }

    setSaving(true);
    try {
      // Normalize phone number
      const normalizedPhone = phone.trim() ? phone.trim().replace(/[\s\-\(\)]/g, '') : '';
      await updateProfile({
        displayName: displayName.trim(),
        username: username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, ''),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: normalizedPhone,
        bio: bio.trim(),
      });
      Alert.alert('Success', 'Profile updated successfully.');
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const charCount = bio.length;
  const maxBioLength = 160;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader
          title="Edit Profile"
          subtitle="Update your public information"
          showBack
        />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            {profile?.photoURL || user?.photoURL ? (
              <Image
                source={{ uri: profile?.photoURL || user?.photoURL || '' }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={48} color={colors.textSecondary} />
              </View>
            )}
            <Pressable
              style={[styles.changePhotoButton, uploadingPhoto && styles.changePhotoButtonDisabled]}
              onPress={handleChangePhoto}
              disabled={uploadingPhoto}
            >
              {uploadingPhoto ? (
                <ActivityIndicator size="small" color={colors.text} />
              ) : (
                <Ionicons name="camera" size={16} color={colors.text} />
              )}
              <Text style={styles.changePhotoText}>Change Photo</Text>
            </Pressable>
          </View>

          {/* Display Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your display name"
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.primary}
            />
          </View>

          {/* Username */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Username</Text>
            <View style={styles.usernameInputWrapper}>
              <Text style={styles.usernamePrefix}>@</Text>
              <TextInput
                style={[styles.input, styles.usernameInput]}
                value={username}
                onChangeText={(text) =>
                  setUsername(text.toLowerCase().replace(/[^a-z0-9_.]/g, ''))
                }
                placeholder="username"
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <Text style={styles.fieldHint}>
              Only letters, numbers, underscores, and periods
            </Text>
          </View>

          {/* First & Last Name Row */}
          <View style={styles.nameRow}>
            <View style={[styles.fieldGroup, styles.halfWidth]}>
              <Text style={styles.fieldLabel}>First Name</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First name"
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
              />
            </View>
            <View style={[styles.fieldGroup, styles.halfWidth]}>
              <Text style={styles.fieldLabel}>Last Name</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last name"
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
              />
            </View>
          </View>

          {/* Bio */}
          <View style={styles.fieldGroup}>
            <View style={styles.bioHeader}>
              <Text style={styles.fieldLabel}>Bio</Text>
              <Text
                style={[
                  styles.charCount,
                  charCount > maxBioLength && styles.charCountOver,
                ]}
              >
                {charCount}/{maxBioLength}
              </Text>
            </View>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={(text) => {
                if (text.length <= maxBioLength) setBio(text);
              }}
              placeholder="Tell us about yourself..."
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.primary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Phone Number */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 234 567 8900"
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.primary}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
            <Text style={styles.fieldHint}>Used for SMS password recovery</Text>
          </View>

          {/* Email (read-only) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>{user?.email || 'No email'}</Text>
              <Ionicons name="lock-closed" size={16} color={colors.textMuted} />
            </View>
            <Text style={styles.fieldHint}>Contact support to change your email</Text>
          </View>

          {/* Save Button */}
          <Pressable
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving || loading}
          >
            {saving ? (
              <Text style={styles.saveButtonText}>Saving...</Text>
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color="#FFF" />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </Pressable>

          <View style={styles.bottomPadding} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.border,
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  changePhotoText: { ...typography.caption, color: colors.text, fontWeight: '500' },
  changePhotoButtonDisabled: {
    opacity: 0.5,
  },

  // Fields
  fieldGroup: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  fieldHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  readOnlyField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    opacity: 0.7,
  },
  readOnlyText: {
    color: colors.textSecondary,
    fontSize: 16,
  },

  // Username
  usernameInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  usernamePrefix: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 16,
    marginRight: 2,
  },
  usernameInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },

  // Name Row
  nameRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  halfWidth: {
    flex: 1,
    marginHorizontal: 0,
    marginBottom: 0,
  },

  // Bio
  bioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  charCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  charCountOver: {
    color: colors.primary,
  },
  bioInput: {
    minHeight: 100,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },

  // Save Button
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    ...typography.subheading,
    color: '#FFF',
  },

  bottomPadding: {
    height: spacing.xl * 3,
  },
});