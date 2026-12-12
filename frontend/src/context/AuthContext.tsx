import type { UserLoginInfo, UserLoginInput } from '@/types/User.type';
import { createContext } from 'react';

interface AuthContextType {
  user: UserLoginInfo | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (user: UserLoginInput) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
