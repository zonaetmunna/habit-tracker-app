import { TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from './app-text';

import { radius, spacing, type, useColors } from '~/theme';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, style, multiline, ...props }: TextFieldProps) {
  const colors = useColors();
  return (
    <View style={{ gap: spacing.xs + 2 }}>
      <AppText
        variant="caption"
        tone="secondary"
        style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textTertiary}
        multiline={multiline}
        style={[
          type.body,
          {
            color: colors.text,
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            borderCurve: 'continuous',
            borderWidth: 1,
            borderColor: error ? colors.danger : colors.separator,
            paddingHorizontal: spacing.s12 + 2,
            paddingVertical: spacing.s12,
            minHeight: multiline ? 88 : 48,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style,
        ]}
        {...props}
      />
      {error ? (
        <AppText variant="subhead" tone="danger" selectable>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="subhead" tone="tertiary">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
