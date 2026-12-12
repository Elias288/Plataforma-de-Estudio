import api from '@/api/client';
import type { UserLoginInfo, UserLoginInput } from '@/types/User.type';
import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserLoginInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/userInfo');
      setUser(res.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status !== 401) {
        console.error(error);
        setError('');
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkUser();
  }, [checkUser]);

  const login = async (userInfo: UserLoginInput) => {
    setLoading(true);
    setError(null);
    try {
      if (userInfo.password.length < 6)
        throw new Error('La contraseña debe tener al menos 6 caracteres');

      const res = await api.post<UserLoginInfo>('/auth/login', {
        email: userInfo.email,
        password: userInfo.password,
      });

      checkUser();
      return res;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error(error.response?.data.message);
        setError(error.response?.data.message);
      } else if (error instanceof Error) {
        console.error(error);
        setError(error.message);
      } else {
        console.error('Error desconocido', error);
        setError('Error desconocido');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    return await api.post('/auth/logout');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
