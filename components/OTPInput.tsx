import { colors, radius, spacing, typography } from '@/constants/theme';
import { useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

type OTPInputProps = {
  length?: number;
  onComplete: (code: string) => void;
  disabled?: boolean;
  error?: string;
};

export function OTPInput({ length = 6, onComplete, disabled = false, error }: OTPInputProps) {
  const [code, setCode] = useState<string[]>(Array(length).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  function handleChange(text: string, index: number) {
    // Handle pasted content
    if (text.length > 1) {
      const digits = text.replace(/[^0-9]/g, '').split('').slice(0, length);
      const newCode = Array(length).fill('');
      digits.forEach((d, i) => {
        newCode[i] = d;
      });
      setCode(newCode);

      // Focus the next empty input or the last one
      const nextIndex = Math.min(digits.length, length - 1);
      inputRefs.current[nextIndex]?.focus();

      if (digits.length === length) {
        Keyboard.dismiss();
        onComplete(digits.join(''));
      }
      return;
    }

    const newCode = [...code];
    newCode[index] = text.replace(/[^0-9]/g, '');
    setCode(newCode);

    if (text && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newCode.every((d) => d !== '') && newCode.join('').length === length) {
      Keyboard.dismiss();
      onComplete(newCode.join(''));
    }
  }

  function handleKeyPress(event: any, index: number) {
    if (event.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newCode = [...code];
      newCode[index - 1] = '';
      setCode(newCode);
    }
  }

  function handleFocus(index: number) {
    // Select all text in the focused input
    inputRefs.current[index]?.setNativeProps({ selection: { start: 0, end: 1 } });
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputsContainer}>
        {Array.from({ length }, (_, i) => (
          <TextInput
            key={i}
            ref={(ref) => {
              inputRefs.current[i] = ref;
            }}
            style={[
              styles.input,
              code[i] && styles.inputFilled,
              error && styles.inputError,
              disabled && styles.inputDisabled,
            ]}
            value={code[i]}
            onChangeText={(text) => handleChange(text, i)}
            onKeyPress={(event) => handleKeyPress(event, i)}
            onFocus={() => handleFocus(i)}
            keyboardType="number-pad"
            maxLength={i === 0 ? length : 1}
            textAlign="center"
            editable={!disabled}
            selectionColor={colors.primary}
            contextMenuHidden
            autoComplete="sms-otp"
            textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
          />
        ))}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  inputsContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  input: {
    width: 48,
    height: 56,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  inputFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  inputError: {
    borderColor: colors.primary,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  errorText: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});