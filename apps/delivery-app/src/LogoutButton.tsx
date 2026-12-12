import { Pressable, Text } from 'react-native';
import { useAuth } from './auth/AuthContext';
import { colors } from './theme';

export function LogoutButton() {
  const { logout } = useAuth();
  return (
    <Pressable onPress={() => void logout()} hitSlop={12}>
      <Text style={{ color: colors.blue, fontWeight: '600' }}>Log out</Text>
    </Pressable>
  );
}
