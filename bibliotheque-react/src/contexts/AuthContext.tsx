import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import axios from 'axios';

interface AuthUser {
  name: string;
  username: string;
  roles: { roleName: string }[];
  userId: number;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  roleMatch: (allowedRoles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): AuthUser | null {
  try {
    const roles = JSON.parse(localStorage.getItem('roles') || 'null');
    const name = JSON.parse(localStorage.getItem('name') || 'null');
    const username = JSON.parse(localStorage.getItem('username') || 'null');
    const userId = JSON.parse(localStorage.getItem('userId') || 'null');
    const token = localStorage.getItem('jwtToken');
    if (roles && name && token) {
      return { name, username: username || name, roles, userId };
    }
  } catch {}
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser);

  const login = useCallback(async (username: string, password: string) => {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL || 'http://localhost:9090'}/authenticate`,
      { username, password },
      { headers: { 'No-Auth': 'True' } }
    );

    const data = response.data;
    localStorage.setItem('jwtToken', data.jwtToken);
    localStorage.setItem('roles', JSON.stringify(data.user.role));
    localStorage.setItem('userId', JSON.stringify(data.user.userId));
    localStorage.setItem('name', JSON.stringify(data.user.name));
    localStorage.setItem('username', JSON.stringify(data.user.username || data.user.name));

    setUser({
      name: data.user.name,
      username: data.user.username || data.user.name,
      roles: data.user.role,
      userId: data.user.userId,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
  }, []);

  const roleMatch = useCallback(
    (allowedRoles: string[]) => {
      if (!user) return false;
      return user.roles.some((r) => allowedRoles.includes(r.roleName));
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        login,
        logout,
        roleMatch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
