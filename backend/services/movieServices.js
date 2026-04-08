const api = require("../api/axiosInstance");

// Buscar filmes por nome
async function searchMovies(query) {
  const response = await api.get("/search/movie", {
    params: { query },
  });
  return response.data;
}

// Buscar detalhes de um filme por ID
async function getMovieById(movieId) {
  const response = await api.get(`/movie/${movieId}`);
  return response.data;
}

// Buscar filmes em cartaz
async function getNowPlaying() {
  const response = await api.get("/movie/now_playing");
  return response.data;
}

// Buscar filmes populares
async function getPopular() {
  const response = await api.get("/movie/popular");
  return response.data;
}

// Buscar filmes mais bem avaliados
async function getTopRated() {
  const response = await api.get("/movie/top_rated");
  return response.data;
}

module.exports = {
  searchMovies,
  getMovieById,
  getNowPlaying,
  getPopular,
  getTopRated,
};