import { useEffect, useState } from 'react';
import { api } from './api';

export function ApiStatus() {
  const [text, setText] = useState('Checking the API...');
  useEffect(() => {
    api.GET('/api/v1/health').then(
      ({ error }) => setText(error ? 'API returned an error' : 'API connected'),
      () => setText('API not reachable'),
    );
  }, []);
  return <p className="text-sm text-slate-500">{text}</p>;
}