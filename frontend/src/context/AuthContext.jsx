import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { apiFetch, clearToken, getToken, setToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'anonymous'));

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (!getToken()) {
        if (active) setStatus('anonymous');
        return;
      }

      try {
        const response = await apiFetch('/auth/me');
        if (active) {
          setUser(response.data.user);
          setStatus('authenticated');
        }
      } catch {
        if (active) {
          clearToken();
          setUser(null);
          setStatus('anonymous');
        }
      }
    }

    hydrate();

    const handleUnauthorized = () => {
      clearToken();
      setUser(null);
      setStatus('anonymous');
    };

    window.addEventListener('dsb:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('dsb:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    });

    setToken(response.data.token);
    setUser(response.data.user);
    setStatus('authenticated');
    return response.data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const response = await apiFetch('/auth/register', {
      method: 'POST',
      body: { name, email, password },
      auth: false,
    });

    setToken(response.data.token);
    setUser(response.data.user);
    setStatus('authenticated');
    return response.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Stateless logout: local clear is authoritative.
    } finally {
      clearToken();
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      login,
      register,
      logout,
    }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
