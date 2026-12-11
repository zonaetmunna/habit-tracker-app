import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { ActivityIndicator } from '~/components/nativewindui/ActivityIndicator';
import { Button } from '~/components/nativewindui/Button';
import { Text } from '~/components/nativewindui/Text';
import { useUserStore } from '~/store/userStore';

export default function LoginScreen() {
  const { login, isLoading } = useUserStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      // useAuthGate moves to the home screen once the session is in.
      await login(email, password);
    } catch (error) {
      Alert.alert(
        'Login Failed',
        error instanceof Error ? error.message : 'Please check your credentials and try again'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1">
      <View className="flex-1 justify-center bg-background p-6">
        <View className="mb-10 items-center">
          <Text className="mb-2 text-3xl font-bold text-primary">Habit Tracker</Text>
          <Text className="text-center text-lg text-muted-foreground">Sign in to your account</Text>
        </View>

        <View className="mb-6">
          <Text className="mb-2 text-sm font-medium">Email</Text>
          <TextInput
            className="w-full rounded-md border border-input bg-card p-4 text-foreground"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View className="mb-6">
          <Text className="mb-2 text-sm font-medium">Password</Text>
          <TextInput
            className="w-full rounded-md border border-input bg-card p-4 text-foreground"
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Link href="/auth/forgot-password" asChild>
          <Text className="mb-6 self-end text-sm text-primary">Forgot password?</Text>
        </Link>

        <Button className="mb-4" onPress={handleLogin} disabled={isLoading}>
          {isLoading ? <ActivityIndicator size="small" color="white" /> : 'Sign In'}
        </Button>

        <View className="flex-row justify-center">
          <Text className="text-muted-foreground">Don't have an account? </Text>
          <Link href="/auth/register" asChild>
            <Text className="text-primary">Sign up</Text>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
