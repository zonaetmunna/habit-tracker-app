import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';

import { ActivityIndicator } from '~/components/nativewindui/ActivityIndicator';
import { Button } from '~/components/nativewindui/Button';
import { Text } from '~/components/nativewindui/Text';
import { useUserStore } from '~/store/userStore';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useUserStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = async () => {
    // Clear any previous errors
    clearError();

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    try {
      await register(email, password, name);
      Alert.alert('Registration Successful', 'Please check your email to verify your account', [
        { text: 'OK', onPress: () => router.replace('./login') },
      ]);
    } catch (err) {
      // Error is handled in the store, but we can provide additional feedback
      Alert.alert('Registration Failed', error || 'An error occurred during registration');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1">
      <ScrollView className="flex-1 bg-background">
        <View className="p-6 pt-12">
          <View className="mb-10 items-center">
            <Text className="mb-2 text-3xl font-bold text-primary">Habit Tracker</Text>
            <Text className="text-center text-lg text-muted-foreground">Create an account</Text>
          </View>

          <View className="mb-5">
            <Text className="mb-2 text-sm font-medium">Full Name</Text>
            <TextInput
              className="w-full rounded-md border border-input bg-card p-4 text-foreground"
              placeholder="Enter your full name"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View className="mb-5">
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

          <View className="mb-5">
            <Text className="mb-2 text-sm font-medium">Password</Text>
            <TextInput
              className="w-full rounded-md border border-input bg-card p-4 text-foreground"
              placeholder="Create a password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <View className="mb-8">
            <Text className="mb-2 text-sm font-medium">Confirm Password</Text>
            <TextInput
              className="w-full rounded-md border border-input bg-card p-4 text-foreground"
              placeholder="Confirm your password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <Button className="mb-4" onPress={handleRegister} disabled={isLoading}>
            {isLoading ? <ActivityIndicator size="small" color="white" /> : 'Sign Up'}
          </Button>

          <View className="mb-6 flex-row justify-center">
            <Text className="text-muted-foreground">Already have an account? </Text>
            <Link href="./login" asChild>
              <Text className="text-primary">Sign in</Text>
            </Link>
          </View>

          <Text className="mt-6 text-center text-xs text-muted-foreground">
            By signing up, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
