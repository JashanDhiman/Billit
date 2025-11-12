'use client';
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, AuthState, LoginInput, SignupInput } from '@/types/auth';
type AuthAction =
  | { type: 'SET_USER'; payload: AuthUser }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_LOADING'; payload: boolean };
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'CLEAR_USER':
      return { user: null, isAuthenticated: false, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}
interface AuthContextValue extends AuthState {
  login: (d: LoginInput) => Promise<void>;
  signup: (d: SignupInput) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });
  const router = useRouter();
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then(({ user }) => {
        if (user) dispatch({ type: 'SET_USER', payload: user });
        else dispatch({ type: 'CLEAR_USER' });
      })
      .catch(() => dispatch({ type: 'CLEAR_USER' }));
  }, []);
  const login = useCallback(
    async (data: LoginInput) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        dispatch({ type: 'SET_LOADING', payload: false });
        throw new Error(json.error || 'Login failed');
      }
      dispatch({ type: 'SET_USER', payload: json.user });
      router.push('/');
    },
    [router]
  );
  const signup = useCallback(
    async (data: SignupInput) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        dispatch({ type: 'SET_LOADING', payload: false });
        throw new Error(json.error || 'Signup failed');
      }
      dispatch({ type: 'SET_USER', payload: json.user });
      router.push('/');
    },
    [router]
  );
  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    dispatch({ type: 'CLEAR_USER' });
    router.push('/login');
  }, [router]);
  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
