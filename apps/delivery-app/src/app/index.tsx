import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ApiStatus } from '../ApiStatus';
import { useAuth } from '../auth/AuthContext';
import { colors } from '../theme';

// Login screen. When the login works, the layout switches to the delivery screens by itself.
export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await login(email.trim().toLowerCase(), password);
    setBusy(false);
    if (!result.ok) setError(result.message);
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>POOC CITY</Text>
      <Text style={styles.title}>Delivery staff</Text>
      <Text style={styles.subtitle}>Log in to see your deliveries.</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable
        style={[styles.button, busy && styles.buttonBusy]}
        disabled={busy || !email || !password}
        onPress={() => void submit()}
      >
        <Text style={styles.buttonText}>{busy ? 'Please wait...' : 'Log in'}</Text>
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
  error: {
    color: colors.red,
    backgroundColor: '#FDECEA',
    borderRadius: 10,
    padding: 12,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: colors.blue,
    borderRadius: 10,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonBusy: { opacity: 0.6 },
  buttonText: { color: colors.white, fontSize: 17, fontWeight: '700' },
});
