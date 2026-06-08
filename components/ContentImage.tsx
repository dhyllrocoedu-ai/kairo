import { base64ToImageUri, isBase64Image } from '@/lib/imageUtils';
import { Image, type ImageContentFit, type ImageStyle } from 'expo-image';
import { StyleSheet, type StyleProp } from 'react-native';

type ContentImageProps = {
  uri: string | number;
  style?: StyleProp<ImageStyle>;
  contentFit?: ImageContentFit;
};

export function ContentImage({ uri, style, contentFit = 'cover' }: ContentImageProps) {
  // Local assets are numbers (from require()), remote URLs are strings
  // Base64 images need to be converted to data URIs
  let source: number | { uri: string };
  if (typeof uri === 'number') {
    source = uri;
  } else if (isBase64Image(uri)) {
    source = { uri: base64ToImageUri(uri) };
  } else {
    source = { uri };
  }

  return (
    <Image
      source={source}
      style={style}
      contentFit={contentFit}
      transition={200}
      cachePolicy="disk"
      allowDownscaling
    />
  );
}

export const contentImageStyles = StyleSheet.create({
  fill: StyleSheet.absoluteFillObject,
});
