import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// ✅ Criando instância centralizada
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ INTERCEPTOR DE REQUISIÇÃO: Envia o token automaticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ INTERCEPTOR DE RESPOSTA: O "Cérebro" do Refresh Token
api.interceptors.response.use(
  (response) => response, // Se a resposta for OK (2xx), apenas retorna
  async (error) => {
    const originalRequest = error.config;

    // Se o erro for 401/403 e ainda não tentamos o retry
    if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          // Tenta renovar o token
          const resp = await axios.post(`${API_URL}/refresh`, { refreshToken });
          
          const { token, refreshToken: newRefreshToken } = resp.data;
          localStorage.setItem("token", token);
          localStorage.setItem("refreshToken", newRefreshToken);

          // Atualiza o header da requisição que falhou e tenta de novo
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest); 
        } catch (refreshError) {
          // Se o refresh token também falhou, desloga o usuário
          localStorage.clear();
          window.location.href = "/login?expired=true";
          return Promise.reject(refreshError);
        }
      }
    }

    // Tratamento de erro amigável para falta de conexão
    if (!error.response) {
      return Promise.reject(new Error("Não foi possível conectar ao servidor."));
    }

    return Promise.reject(error.response.data || new Error("Erro no servidor"));
  }
);

/* --- FUNÇÕES DE EXPORTAÇÃO --- */

// ✅ Login (Salva os tokens)
export async function loginRequest(email, password) {
  const response = await api.post("/login", { email, password });
  const { token, refreshToken } = response.data;
  
  if (token && refreshToken) {
    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
  }
  return response.data;
}

// ✅ Buscar perfil (Não precisa mais passar o token manualmente!)
export async function getPerfil() {
  const response = await api.get("/perfil");
  return response.data;
}

// ✅ Alterar email
export async function alterarEmail(email) {
  const response = await api.put("/perfil/email", { email });
  return response.data;
}

// ✅ Alterar senha
export async function alterarSenha(senhaAtual, novaSenha) {
  const response = await api.put("/perfil/senha", { senhaAtual, novaSenha });
  return response.data;
}

// ✅ Alterar foto
export async function alterarFoto(foto) {
  const response = await api.put("/perfil/foto", { foto });
  return response.data;
}
export async function logoutRequest() {
  const refreshToken = localStorage.getItem("refreshToken");
  try {
    await api.post("/logout", { refreshToken });
  } catch (err) {
    console.error("Erro no logout:", err);
  } finally {
    localStorage.clear();
    window.location.href = "/login";
  }
}

export default api;