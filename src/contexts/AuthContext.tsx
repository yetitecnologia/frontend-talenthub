import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

const API_URL = import.meta.env.VITE_API_URL;

type UserType = {
  email: string;
  role: string;
  userId?: string;
  name: string;
};

type AuthContextType = {
  user: UserType | null;
  token: string | null;
  userId: string | null;
  signin: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  signout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  userId: null,
  signin: async () => ({ success: false }),
  signout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

function decodeJWT(token: string): UserType | null {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return {
      email: decoded.email,
      role: decoded.role,
      userId: decoded.userId,
      name: decoded.name
    };
  } catch {
    return null;
  }
}

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      const decodedUser = decodeJWT(storedToken);
      setUser(decodedUser);
    }
  }, []);

  const signin = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (response.ok && result.token) {
        localStorage.setItem("token", result.token);
        setToken(result.token);
        const decodedUser = decodeJWT(result.token);
        setUser(decodedUser);
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      return { success: false, error: "Erro de conexão." };
    }
  };

  const signout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, userId: user?.userId ?? null, signin, signout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
