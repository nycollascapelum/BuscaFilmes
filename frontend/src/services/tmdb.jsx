import axios from "axios";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

// ✅ Criando uma instância do Axios configurada para o TMDB
const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: "pt-BR",
  },
});

/**
 * Função genérica para buscar dados
 * O Axios já lança erro automaticamente se o status não for 2xx
 */
export async function fetchTMDB(endpoint) {
  try {
    const response = await tmdb.get(endpoint);
    // No Axios, os dados retornados pela API ficam em .data
    return response.data.results || [];
  } catch (error) {
    console.error("Erro ao buscar dados do TMDB:", error.message);
    throw new Error("Erro ao carregar filmes/séries");
  }
}
/**
 * Busca os dados da Home
 * Note que agora os endpoints não precisam da concatenação manual da chave e idioma
 */
export async function fetchHome() {
  console.log("Iniciando busca de dados da Home..."); // Adicione isso
  try {
    const [populares, emAlta, lancamentos, series] = await Promise.all([
      tmdb.get("/movie/popular"),
      tmdb.get("/trending/movie/week"),
      tmdb.get("/movie/now_playing"),
      tmdb.get("/tv/popular"),
    ]);

    return {
      populares: populares.data.results || [],
      emAlta: emAlta.data.results || [],
      lancamentos: lancamentos.data.results || [],
      series: series.data.results || [],
    };
  } catch (error) {
    console.error("Erro detalhado no fetchHome:", error.response?.data || error.message);
    throw error;
  }
}

/**
 * Busca o trailer do filme no YouTube via TMDB
 */
export async function fetchTrailer(movieId, type = "movie") {
  try {
    const response = await tmdb.get(`/${type}/${movieId}/videos`);
    const videos = response.data.results || [];

    // Prioriza trailer em português, senão qualquer vídeo do YouTube
    const trailer =
      videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ||
      videos.find((v) => v.site === "YouTube");

    return trailer ? trailer.key : null;
  } catch (error) {
    console.error("Erro ao buscar trailer:", error.message);
    return null;
  }
}
