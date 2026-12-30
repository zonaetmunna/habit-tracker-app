import { Children, Fragment, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './app-text';

import { radius, shadows, spacing, useColors } from '~/theme';

type SectionProps = {
  title?: string;
  footer?: string;
  children: ReactNode;
  /** Rows get hairline separators; set false for free-form content. */
  rows?: boolean;
  style?: StyleProp<ViewStyle>;
};

// A grouped surface: title above, rows inside one rounded block split by hairlines.
export function Section({ title, footer, children, rows = true, style }: SectionProps) {
  const colors = useColors();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[{ gap: spacing.sm }, style]}>
      {title ? (
        <AppText
          variant="caption"
          tone="secondary"
          style={{ textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: spacing.xs }}>
          {title}
        </AppText>
      ) : null}
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderCurve: 'continuous',
          boxShadow: shadows.card,
          overflow: 'hidden',
          padding: rows ? 0 : spacing.md,
        }}>
        {rows
          ? items.map((child, index) => (
              <Fragment key={index}>
                {index > 0 ? (
                  <View
                    style={{ height: 1, backgroundColor: colors.separator, marginLeft: spacing.md }}
                  />
                ) : null}
                {child}
              </Fragment>
            ))
          : children}
      </View>
      {footer ? (
        <AppText variant="subhead" tone="tertiary" style={{ paddingHorizontal: spacing.xs }}>
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}
