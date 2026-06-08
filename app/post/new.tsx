import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { estimateBase64Size } from '@/lib/imageUtils';
import { createPost, updatePost, uploadPostImages } from '@/lib/social';
import { POST_CATEGORIES, type PostCategory, type PostVisibility } from '@/types/social';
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

export default function NewPostScreen() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [images, setImages] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<PostCategory>('other');
  const [gear, setGear] = useState('');
  const [locationName, setLocationName] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [showVisibilityPicker, setShowVisibilityPicker] = useState(false);

  async function handlePickImages() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos to create posts.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.3,
    });

    if (result.canceled || !result.assets.length) return;

    const uris = result.assets.map((asset) => asset.uri);
    setImages((prev) => [...prev, ...uris].slice(0, 10));
  }

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow camera access to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3,
    });

    if (result.canceled || !result.assets[0]) return;

    setImages((prev) => [...prev, result.assets[0].uri].slice(0, 10));
  }

  function handleRemoveImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function handlePhotoAction() {
    Alert.alert('Add Photos', 'Choose an option', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Library', onPress: handlePickImages },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function handlePublish() {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to create posts.');
      return;
    }

    if (images.length === 0) {
      Alert.alert('Add Photos', 'Please add at least one photo to your post.');
      return;
    }

    if (!caption.trim()) {
      Alert.alert('Add Caption', 'Please add a caption to your post.');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      // Create post document first to get ID
      const authorName = profile?.displayName || user.displayName || 'Anonymous';
      const authorPhoto = profile?.photoURL || user.photoURL || '';

      const postData = {
         authorUid: user.uid,
         authorName,
         ...(authorPhoto ? { authorPhoto } : {}),
         images: [] as string[],
         caption: caption.trim(),
         tags: tags
           .split(',')
           .map((t) => t.trim().toLowerCase())
           .filter(Boolean),
         category,
         visibility,
         ...(gear.trim() ? { gear: gear.trim() } : {}),
         ...(locationName.trim() ? { locationName: locationName.trim() } : {}),
       };

      // Create post with empty images array first
      const post = await createPost(postData);

      // Convert images to base64 and store in Firestore (Spark plan compatible)
      const base64Images = await uploadPostImages(images, post.id, (progress) => {
        setUploadProgress(progress.progress);
      });

      // Check total size (Firestore document limit is 1MB)
      const totalSize = base64Images.reduce((sum, b64) => sum + estimateBase64Size(b64), 0);
      if (totalSize > 900000) {
        // Delete the post if images are too large
        await updatePost(post.id, { images: [] });
        throw new Error(`Images too large (${Math.round(totalSize / 1024)}KB). Please use fewer or smaller images. Max ~900KB total.`);
      }

      // Update post with base64 image data
      await updatePost(post.id, { images: base64Images });

      Alert.alert('Success', 'Your post has been published!', [
        {
          text: 'View Post',
          onPress: () => router.push(`/post/${post.id}` as any),
        },
        {
          text: 'Back to Feed',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Failed to create post:', error);
      Alert.alert('Error', error.message || 'Failed to publish post. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader
          title="New Post"
          showBack
          onBackPress={() => router.back()}
          rightAction={
            <Pressable
              style={[styles.publishButton, loading && styles.publishButtonDisabled]}
              onPress={handlePublish}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.publishButtonText}>Publish</Text>
              )}
            </Pressable>
          }
        />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Image Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Photos</Text>

              <View style={styles.imageGrid}>
                {images.map((uri, index) => (
                  <View key={index} style={styles.imageItem}>
                    <Image source={{ uri }} style={styles.imageThumbnail} />
                    <Pressable
                      style={styles.removeButton}
                      onPress={() => handleRemoveImage(index)}
                    >
                      <Ionicons name="close-circle" size={22} color="#FFF" />
                    </Pressable>
                  </View>
                ))}

                {images.length < 10 && (
                  <Pressable style={styles.addImageButton} onPress={handlePhotoAction}>
                    <Ionicons name="add-circle-outline" size={40} color={colors.primary} />
                    <Text style={styles.addImageText}>
                      {images.length === 0 ? 'Add Photos' : `Add More (${10 - images.length})`}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            {/* Upload Progress */}
            {loading && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
                </View>
                <Text style={styles.progressText}>Uploading... {uploadProgress}%</Text>
              </View>
            )}

            {/* Caption */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Caption</Text>
              <TextInput
                style={styles.captionInput}
                value={caption}
                onChangeText={setCaption}
                placeholder="Write a caption about your shot..."
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={2200}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>{caption.length}/2200</Text>
            </View>

            {/* Category */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category</Text>
              <Pressable
                style={styles.categoryButton}
                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
              >
                <Ionicons
                  name={(POST_CATEGORIES.find((c) => c.value === category)?.icon || 'images') as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.categoryButtonText}>
                  {POST_CATEGORIES.find((c) => c.value === category)?.label || 'Select Category'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
              </Pressable>

              {showCategoryPicker && (
                <View style={styles.categoryPicker}>
                  {POST_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat.value}
                      style={[
                        styles.categoryOption,
                        category === cat.value && styles.categoryOptionActive,
                      ]}
                      onPress={() => {
                        setCategory(cat.value);
                        setShowCategoryPicker(false);
                      }}
                    >
                      <Ionicons
                        name={cat.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={category === cat.value ? '#FFF' : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.categoryOptionText,
                          category === cat.value && styles.categoryOptionTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Gear */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Camera Gear (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={gear}
                onChangeText={setGear}
                placeholder="e.g., Sony A7III, 50mm f/1.2, Canon R5"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Location */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={locationName}
                onChangeText={setLocationName}
                placeholder="e.g., Manila Airport Perimeter, Sunset Blvd"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Tags */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={tags}
                onChangeText={setTags}
                placeholder="Separate tags with commas (e.g., aviation, sunset, spotting)"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Visibility */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Visibility</Text>
              <Pressable
                style={styles.categoryButton}
                onPress={() => setShowVisibilityPicker(!showVisibilityPicker)}
              >
                <Ionicons
                  name={
                    visibility === 'public' ? 'earth' :
                    visibility === 'followers' ? 'people' :
                    visibility === 'friends' ? 'heart' :
                    visibility === 'private' ? 'lock-closed' : 'settings'
                  }
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.categoryButtonText}>
                  {visibility === 'public' ? 'Public' :
                   visibility === 'followers' ? 'Followers Only' :
                   visibility === 'friends' ? 'Friends Only' :
                   visibility === 'friends_except' ? 'Friends Except...' :
                   visibility === 'custom' ? 'Custom' :
                   'Private'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
              </Pressable>

              {showVisibilityPicker && (
                <View style={styles.categoryPicker}>
                  {[
                    { value: 'public' as const, label: 'Public', icon: 'earth', desc: 'Anyone can see' },
                    { value: 'followers' as const, label: 'Followers', icon: 'people', desc: 'Followers only' },
                    { value: 'friends' as const, label: 'Friends', icon: 'heart', desc: 'Mutual followers' },
                    { value: 'friends_except' as const, label: 'Friends Except', icon: 'remove-circle', desc: 'Exclude some friends' },
                    { value: 'custom' as const, label: 'Custom', icon: 'settings', desc: 'Choose who can see' },
                    { value: 'private' as const, label: 'Private', icon: 'lock-closed', desc: 'Only you' },
                  ].map((opt) => (
                    <Pressable
                      key={opt.value}
                      style={[
                        styles.visibilityOption,
                        visibility === opt.value && styles.visibilityOptionActive,
                      ]}
                      onPress={() => {
                        setVisibility(opt.value);
                        setShowVisibilityPicker(false);
                      }}
                    >
                      <Ionicons
                        name={opt.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={visibility === opt.value ? '#FFF' : colors.textSecondary}
                      />
                      <View style={styles.visibilityOptionText}>
                        <Text
                          style={[
                            styles.visibilityLabel,
                            visibility === opt.value && styles.visibilityLabelActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                        <Text style={styles.visibilityDesc}>{opt.desc}</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 3,
  },

  // Publish Button
  publishButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  publishButtonDisabled: {
    opacity: 0.5,
  },
  publishButtonText: {
    ...typography.label,
    color: '#FFF',
    fontWeight: '600',
  },

  // Section
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Image Grid
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  imageItem: {
    position: 'relative',
    width: '30%',
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  imageThumbnail: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 11,
  },
  addImageButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.primary + '40',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  addImageText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },

  // Progress
  progressContainer: {
    marginBottom: spacing.lg,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },

  // Caption Input
  captionInput: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 100,
  },
  charCount: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
  },

  // Category
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  categoryButtonText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  categoryPicker: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  categoryOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryOptionText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  categoryOptionTextActive: {
    color: '#FFF',
  },

  // Text Input
  textInput: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },

  // Visibility Options
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    marginBottom: spacing.xs,
  },
  visibilityOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  visibilityOptionText: {
    flex: 1,
  },
  visibilityLabel: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  visibilityLabelActive: {
    color: '#FFF',
  },
  visibilityDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
