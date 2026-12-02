import { useEffect, useState } from 'react';
import api from '../api/client';
import { AuthContext } from './authContextObject';

const TOKEN_KEY = 'habs_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // only need to wait if there is a saved token to check
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  // If a token is saved, ask the API who we are (token may have expired)
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    return saveSession(res.data);
  }

  async function register(form) {
    const res = await api.post('/auth/register', form);
    return saveSession(res.data);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
