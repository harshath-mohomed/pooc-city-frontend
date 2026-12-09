import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ApiStatus } from '../ApiStatus';
import { colors } from '../theme';

// Login screen (placeholder). Real login with the API comes in Sprint 1 and Sprint 6.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>POOC CITY</Text>
      <Text style={styles.title}>Delivery staff</Text>
      <Text style={styles.subtitle}>Log in to see your deliveries.</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Pressable style={styles.button} onPress={() => router.replace('/deliveries')}>
        <Text style={styles.buttonText}>Log in</Text>
      </Pressable>
      <ApiStatus />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  brand: { fontSize: 28, fontWeight: '800', color: colors.blue, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: { color: colors.grey, textAlign: 'center', marginBottom: 12 },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: colors.blue,
    borderRadius: 10,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonText: { color: colors.white, fontSize: 17, fontWeight: '700' },
});
