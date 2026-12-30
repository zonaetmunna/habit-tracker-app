import { router } from 'expo-router';
import { View } from 'react-native';

import { MessageState } from '~/components/ui/screen-states';
import { useColors } from '~/theme';

export default function NotFoundScreen() {
  const colors = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
      <MessageState
        icon="info"
        title="This page doesn't exist"
        action={{ title: 'Go to today', onPress: () => router.replace('/') }}
      />
    </View>
  );
}
