
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import api from "../lib/api";

export interface Organization {
  id: string;
  organizationName: string;
  email: string;
}

interface AuthResponse {
  token: string;
  organization: Organization;
}

interface AuthContextType {
  organization: Organization | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    organizationName: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getSavedOrganization = (): Organization | null => {
  try {
    const saved = localStorage.getItem("organization");
    return saved ? JSON.parse(saved) as Organization : null;
  } catch {
    localStorage.removeItem("organization");
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [organization, setOrganization] = useState<Organization | null>(
    getSavedOrganization
  );

  const isAuthenticated = Boolean(
    localStorage.getItem("token") && organization
  );

  const saveSession = (data: AuthResponse) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("organization", JSON.stringify(data.organization));
    setOrganization(data.organization);
  };

  const login = async (email: string, password: string) => {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    saveSession(response.data);
  };

  const register = async (
    organizationName: string,
    email: string,
    password: string
  ) => {
    const response = await api.post<AuthResponse>("/auth/register", {
      organizationName,
      email,
      password,
    });

    saveSession(response.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("organization");
    setOrganization(null);
  };

  return (
    <AuthContext.Provider
      value={{
        organization,
        isAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};
