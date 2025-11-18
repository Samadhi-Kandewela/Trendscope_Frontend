// src/hooks/useAuth.tsx
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  created_at?: string | null;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // On first load, pull from localStorage
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("ts_token");
      const storedUser = localStorage.getItem("ts_user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("Failed to read auth from localStorage:", err);
    }
  }, []);

  const login = (newToken: string, newUser: AuthUser) => {
    setUser(newUser);
    setToken(newToken);

    try {
      localStorage.setItem("ts_token", newToken);
      localStorage.setItem("ts_user", JSON.stringify(newUser));
    } catch (err) {
      console.error("Failed to save auth to localStorage:", err);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    try {
      localStorage.removeItem("ts_token");
      localStorage.removeItem("ts_user");
    } catch (err) {
      console.error("Failed to clear auth from localStorage:", err);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
