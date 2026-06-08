import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { base64ToImageUri, estimateBase64Size, isBase64Image } from '@/lib/imageUtils';
import { getPost, updatePost, uploadPostImages } from '@/lib/social';
import { POST_CATEGORIES, type Post, type PostCategory, type PostVisibility } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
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

export default function EditPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form state
  const [images, setImages] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<PostCategory>('other');
  const [gear, setGear] = useState('');
  const [locationName, setLocationName] = useState('');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('public');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showVisibilityPicker, setShowVisibilityPicker] = useState(false);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    getPost(id)
      .then((p) => {
        if (!p) {
          Alert.alert('Error', 'Post not found.');
          router.back();
          return;
        }

        // Verify ownership
        if (p.authorUid !== user?.uid) {
          Alert.alert('Error', 'You can only edit your own posts.');
          router.back();
          return;
        }

        setPost(p);
        setExistingImages(p.images || []);
        setImages(p.images || []);
        setCaption(p.caption || '');
        setCategory(p.category || 'other');
        setGear(p.gear || '');
        setLocationName(p.locationName || '');
        setTags((p.tags || []).join(', '));
        setVisibility(p.visibility || 'public');
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load post:', error);
        Alert.alert('Error', 'Failed to load post.');
        setLoading(false);
      });
  }, [id, user?.uid]);

  async function handlePickImages() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photos.');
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
    const totalImages = existingImages.length + images.filter((img) => img.startsWith('file:')).length + uris.length;
    if (totalImages > 10) {
      Alert.alert('Limit Reached', 'You can only have up to 10 images per post.');
      return;
    }

    setImages((prev) => [...prev, ...uris]);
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
      quality: 0.3,
    });

    if (result.canceled || !result.assets[0]) return;

    const totalImages = existingImages.length + images.filter((img) => img.startsWith('file:')).length + 1;
    if (totalImages > 10) {
      Alert.alert('Limit Reached', 'You can only have up to 10 images per post.');
      return;
    }

    setImages((prev) => [...prev, result.assets[0].uri]);
  }

  function handleRemoveImage(index: number) {
    const image = images[index];
    // Track removed existing images (http URLs or base64 data)
    if (image.startsWith('http') || isBase64Image(image)) {
      setRemovedImages((prev) => [...prev, image]);
      setExistingImages((prev) => prev.filter((img) => img !== image));
    }
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function handlePhotoAction() {
    Alert.alert('Add Photos', 'Choose an option', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Library', onPress: handlePickImages },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function handleSave() {
    if (!user || !post) return;

    if (images.length === 0) {
      Alert.alert('Add Photos', 'Please add at least one photo to your post.');
      return;
    }

    if (!caption.trim()) {
      Alert.alert('Add Caption', 'Please add a caption to your post.');
      return;
    }

    setSaving(true);
    setUploadProgress(0);

    try {
      // Find new images (local file URIs)
      const newImages = images.filter((img) => img.startsWith('file:') || img.startsWith('content:'));
      let uploadedBase64: string[] = [];

      // Convert new images to base64 if any
      if (newImages.length > 0) {
        uploadedBase64 = await uploadPostImages(newImages, post.id, (progress) => {
          setUploadProgress(progress.progress);
        });
      }

      // Combine existing (non-removed) images with newly uploaded base64 ones
      const finalImages = [
        ...images.filter((img) => (img.startsWith('http') || isBase64Image(img)) && !removedImages.includes(img)),
        ...uploadedBase64,
      ];

      // Check total size (Firestore document limit is 1MB)
      const totalSize = finalImages.reduce((sum, img) => {
        if (isBase64Image(img)) {
          return sum + estimateBase64Size(img);
        }
        return sum;
      }, 0);
      if (totalSize > 900000) {
        throw new Error(`Images too large (${Math.round(totalSize / 1024)}KB). Please use fewer or smaller images. Max ~900KB total.`);
      }

      // Update post
      await updatePost(post.id, {
        images: finalImages,
        caption: caption.trim(),
        tags: tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        category,
        visibility,
        gear: gear.trim() || undefined,
        locationName: locationName.trim() || undefined,
      });

      Alert.alert('Success', 'Post updated successfully!', [
        {
          text: 'View Post',
          onPress: () => router.push(`/post/${post.id}` as any),
        },
        {
          text: 'Back',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Failed to update post:', error);
      Alert.alert('Error', error.message || 'Failed to update post. Please try again.');
    } finally {
      setSaving(false);
      setUploadProgress(0);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Edit Post" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScreenHeader
          title="Edit Post"
          showBack
          onBackPress={() => router.back()}
          rightAction={
            <Pressable
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </Pressable>
          }
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Image Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Photos</Text>

              <View style={styles.imageGrid}>
                {images.map((uri, index) => (
                  <View key={`${index}-${uri}`} style={styles.imageItem}>
                    <Image source={{ uri: isBase64Image(uri) ? base64ToImageUri(uri) : uri }} style={styles.imageThumbnail} />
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
            {saving && (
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
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 4,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Save Button
  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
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