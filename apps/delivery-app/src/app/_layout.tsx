import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { AuthProvider } from '../auth/AuthProvider';
import { useAuth } from '../auth/AuthContext';
import { LogoutButton } from '../LogoutButton';
import { colors } from '../theme';

function Navigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.blue} size="large" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.blue,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {/* Not logged in: only the login screen exists. */}
      <Stack.Protected guard={!user}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack.Protected>

      {/* Logged in: the delivery screens exist, and the login screen does not. */}
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="deliveries/index"
          options={{ title: 'My deliveries', headerRight: () => <LogoutButton /> }}
        />
        <Stack.Screen name="deliveries/[id]" options={{ title: 'Delivery' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Navigator />
    </AuthProvider>
  );
}
