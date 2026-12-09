import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { api } from './api';
import { colors } from './theme';

// Quick proof that the phone can reach the API.
export function ApiStatus() {
  const [text, setText] = useState('Checking the API...');
  useEffect(() => {
    api.GET('/api/v1/health').then(
      ({ error }) => setText(error ? 'API returned an error' : 'API connected'),
      () => setText('API not reachable'),
    );
  }, []);
  return <Text style={{ color: colors.grey, fontSize: 12 }}>{text}</Text>;
}
