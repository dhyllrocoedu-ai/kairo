import { ContentImage } from '@/components/ContentImage';
import { colors, radius, spacing } from '@/constants/theme';
import { useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';

type ImageGalleryProps = {
  images: (string | number)[];
  keyPrefix?: string;
  height?: number;
};

const { width: screenWidth } = Dimensions.get('window');

export function ImageGallery({ images, keyPrefix = 'gallery', height = 220 }: ImageGalleryProps) {
  const [active, setActive] = useState(0);
  const unique = [...new Set(images)].filter(Boolean);

  if (unique.length <= 1) return null;

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / (screenWidth - spacing.md * 2));
          setActive(index);
        }}
      >
        {unique.map((uri, index) => (
          <ContentImage
            key={`${keyPrefix}-slide-${index}`}
            uri={uri}
            style={[styles.slide, { width: screenWidth - spacing.md * 2, height }]}
          />
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {unique.map((uri, i) => (
          <Pressable key={`${keyPrefix}-dot-${i}`} onPress={() => setActive(i)}>
            <View style={[styles.dot, i === active && styles.dotActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  slide: { borderRadius: radius.md, marginRight: spacing.sm },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.primary, width: 20 },
});
