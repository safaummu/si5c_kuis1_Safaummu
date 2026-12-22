import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';
import api from './services/api';
import AuthContext from './authContext';

const TOKEN_KEY = 'gym-members-token';
const ROLE_KEY = 'gym-members-role';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY))
  );
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      if (active) setUser(null);
    };

    window.addEventListener('gym-members:unauthorized', handleUnauthorized);

    if (localStorage.getItem(TOKEN_KEY)) {
      api.get('/auth/me')
        .then((response) => {
          if (active) {
            setUser(response.data.data);
            localStorage.setItem(ROLE_KEY, response.data.data.role);
          }
        })
        .catch((requestError) => {
          if (!active) return;
          if (requestError.response?.status !== 401) {
            setError(
              requestError.response?.data?.message ||
              'Sesi login tidak dapat diverifikasi. Periksa koneksi API.'
            );
          }
          setUser(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
      window.removeEventListener('gym-members:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (email, password, role) => {
    const response = await api.post(`/auth/login/${role}`, { email, password });
    localStorage.setItem(TOKEN_KEY, response.data.token);
    localStorage.setItem(ROLE_KEY, response.data.user.role);
    setUser(response.data.user);
    setError('');
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    error,
    login,
    logout,
    hasRole: (...roles) => Boolean(user && roles.includes(user.role))
  }), [user, loading, error, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
