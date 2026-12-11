import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { ActivityIndicator } from '~/components/nativewindui/ActivityIndicator';
import { Button } from '~/components/nativewindui/Button';
import { Text } from '~/components/nativewindui/Text';
import { resetPassword } from '~/lib/auth-utils';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword(email);
      setIsSubmitted(true);
    } catch (error) {
      Alert.alert(
        'Reset Password Failed',
        'An error occurred while attempting to reset your password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <View className="flex-1 justify-center bg-background p-6">
        <View className="mb-10 items-center">
          <Text className="mb-2 text-3xl font-bold text-primary">Habit Tracker</Text>
          <Text className="mb-6 text-center text-lg text-muted-foreground">
            Password Reset Email Sent
          </Text>
          <Text className="mb-8 text-center text-muted-foreground">
            We've sent a password reset link to your email. Please check your inbox and follow the
            instructions to reset your password.
          </Text>
          <Button className="mb-4 w-full" onPress={() => router.replace('../login')}>
            Back to Login
          </Button>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1">
      <View className="flex-1 justify-center bg-background p-6">
        <View className="mb-10 items-center">
          <Text className="mb-2 text-3xl font-bold text-primary">Habit Tracker</Text>
          <Text className="text-center text-lg text-muted-foreground">Reset Your Password</Text>
        </View>

        <Text className="mb-6 text-muted-foreground">
          Enter your email address and we'll send you a link to reset your password.
        </Text>

        <View className="mb-8">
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

        <Button className="mb-4" onPress={handleResetPassword} disabled={isLoading}>
          {isLoading ? <ActivityIndicator size="small" color="white" /> : 'Send Reset Link'}
        </Button>

        <View className="flex-row justify-center">
          <Text className="text-muted-foreground">Remember your password? </Text>
          <Link href="../login" asChild>
            <Text className="text-primary">Back to login</Text>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
