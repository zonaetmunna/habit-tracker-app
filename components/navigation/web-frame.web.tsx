import type { ReactNode } from 'react';
import { View } from 'react-native';

import { layout, useColors } from '~/theme';

// The web demo shows the app as a centred column instead of stretching across a desktop.
export function WebFrame({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.outerWeb, alignItems: 'center' }}>
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: layout.maxContentWidth,
          backgroundColor: colors.background,
          boxShadow: '0 0 32px rgba(0, 0, 0, 0.08)',
        }}>
        {children}
      </View>
    </View>
  );
}
