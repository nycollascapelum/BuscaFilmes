import { createContext, useContext, useState } from "react"
import { getPerfil } from "../services/api" // ajuste o caminho

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    const foto = localStorage.getItem("foto");
    return token && email ? { token, email, foto: foto || null } : null;
  });

 const login = async (data) => {
  localStorage.setItem("token", data.token);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("email", data.email);

  // ✅ PRIMEIRO seta o usuário
  setUser({ email: data.email, token: data.token, foto: null });

  try {
    // ✅ DEPOIS busca o perfil
    const perfil = await getPerfil();
    const foto = perfil.foto || null;

    localStorage.setItem("foto", foto || "");

    // ✅ Atualiza depois
    setUser((prev) => ({ ...prev, foto }));
  } catch {
    console.warn("Perfil não carregado");
  }
};

  // ✅ Atualiza a foto no contexto sem precisar relogar
  const atualizarFoto = (novaFoto) => {
    localStorage.setItem("foto", novaFoto || "");
    setUser((prev) => ({ ...prev, foto: novaFoto || null }));
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, atualizarFoto }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);