import { createContext, useContext, useState } from "react"

export const AuthContext = createContext();


export function AuthProvider({ children }) {
  // ✅ Inicializa lendo o localStorage — mantém sessão ao recarregar
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    const foto = localStorage.getItem("foto");
    return token && email ? { token, email, foto: foto || null } : null;
  });

  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("email", data.email);
    if (data.foto !== undefined) localStorage.setItem("foto", data.foto || "");
    setUser({ email: data.email, token: data.token, foto: data.foto || null });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("foto");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);