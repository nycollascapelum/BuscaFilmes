const API_URL = import.meta.env.VITE_API_URL;
;

// ✅ Função auxiliar para tratar erros de rede
async function handleResponse(response) {
  // ✅ Token expirado ou inválido — redireciona para login
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("foto");
    window.location.href = "/login";
    return;
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Erro no servidor");
  }
  return data;
}

// ✅ Login
export async function loginRequest(email, password) {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.status === 401) return null; // ← intercepta antes do handleResponse

    return await handleResponse(response);
  } catch (err) {
    if (err.message === "Failed to fetch") {
      throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
    }
    throw err;
  }
}

// ✅ Registro
export async function registerRequest(email, password) {
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return await handleResponse(response);
  } catch (err) {
    if (err.message === "Failed to fetch") {
      throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
    }
    throw err;
  }
}

// ✅ Requisição autenticada (rotas protegidas)
export async function authRequest(endpoint, token, options = {}) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    return await handleResponse(response);
  } catch (err) {
    if (err.message === "Failed to fetch") {
      throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
    }
    throw err;
  }
}

// ✅ Buscar perfil
export async function getPerfil(token) {
  return authRequest("/perfil", token);
}

// ✅ Alterar email
export async function alterarEmail(token, email) {
  return authRequest("/perfil/email", token, {
    method: "PUT",
    body: JSON.stringify({ email }),
  });
}

// ✅ Alterar senha
export async function alterarSenha(token, senhaAtual, novaSenha) {
  return authRequest("/perfil/senha", token, {
    method: "PUT",
    body: JSON.stringify({ senhaAtual, novaSenha }),
  });
}

// ✅ Alterar foto
export async function alterarFoto(token, foto) {
  return authRequest("/perfil/foto", token, {
    method: "PUT",
    body: JSON.stringify({ foto }),
  });
}