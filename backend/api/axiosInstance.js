const axios = require("axios");

// Instância base para APIs externas (ex: TMDB, OMDB, etc.)
const api = axios.create({
  baseURL: process.env.EXTERNAL_API_URL || "https://api.themoviedb.org/3",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de requisição — adiciona a API Key automaticamente
api.interceptors.request.use(
  (config) => {
    const apiKey = process.env.TMDB_API_KEY;
    if (apiKey) {
      config.params = {
        ...config.params,
        api_key: apiKey,
        language: "pt-BR",
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de resposta — trata erros globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        `[API Error] Status: ${error.response.status} | URL: ${error.config?.url}`
      );
    } else if (error.request) {
      console.error("[API Error] Sem resposta do servidor externo");
    } else {
      console.error("[API Error]", error.message);
    }
    return Promise.reject(error);
  }
);

module.exports = api;