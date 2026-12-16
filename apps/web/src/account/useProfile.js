import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';

export function useProfile(token, onExpire) {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    request('/auth/me', { token, signal: controller.signal })
      .then(({ profile }) => {
        if (!controller.signal.aborted) setProfile(profile);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.sessionExpired) onExpire(token);
        else setLoadError(error.message);
      });
    return () => controller.abort();
  }, [token, onExpire, attempt]);

  function retry() {
    setLoadError('');
    setAttempt((previous) => previous + 1);
  }

  async function save(changes) {
    const { profile } = await request('/auth/me', { method: 'PATCH', body: changes, token });
    setProfile(profile);
  }

  return { profile, loadError, retry, save };
}
