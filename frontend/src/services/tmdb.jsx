const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const LANG = "language=pt-BR";

export async function fetchTMDB(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}&${LANG}`);

  if (!res.ok) {
    throw new Error("Erro ao buscar dados do TMDB");
  }

  const data = await res.json();
  return data.results || [];
}

export async function fetchHome() {
  const [populares, emAlta, lancamentos, series] = await Promise.all([
    fetchTMDB(`/movie/popular?api_key=${API_KEY}`),
    fetchTMDB(`/trending/movie/week?api_key=${API_KEY}`),
    fetchTMDB(`/movie/now_playing?api_key=${API_KEY}`),
    fetchTMDB(`/tv/popular?api_key=${API_KEY}`),
  ]);

  return { populares, emAlta, lancamentos, series };
}

// ✅ Busca o trailer do filme no YouTube via TMDB
export async function fetchTrailer(movieId, type = "movie") {
  const res = await fetch(
    `${BASE_URL}/${type}/${movieId}/videos?api_key=${API_KEY}&language=pt-BR`
  );
  const data = await res.json();
  const videos = data.results || [];

  // Prioriza trailer em português, senão pega em inglês
  const trailer =
    videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ||
    videos.find((v) => v.site === "YouTube");

  return trailer ? trailer.key : null;
}