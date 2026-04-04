import { useEffect, useState } from "react";
import axios from "axios"; // 1. Importar Axios
import Section from "../components/Section";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

// ✅ Criando uma instância do Axios para evitar repetição de código
const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: "pt-BR",
  },
});

async function fetchFilmes(generoId = "") {
  // Configuração de filtro opcional
  const paramsAdicionais = generoId ? { with_genres: generoId } : {};

  try {
    const [populares, emAlta, melhores, lancamentos] = await Promise.all([
      tmdb.get("/discover/movie", { params: { ...paramsAdicionais, sort_by: "popularity.desc" } }),
      tmdb.get("/discover/movie", { params: { ...paramsAdicionais, sort_by: "vote_count.desc" } }),
      tmdb.get("/discover/movie", { params: { ...paramsAdicionais, sort_by: "vote_average.desc", "vote_count.gte": 1000 } }),
      tmdb.get("/discover/movie", { 
        params: { 
          ...paramsAdicionais, 
          "primary_release_date.gte": "2024-01-01",
          "primary_release_date.lte": new Date().toISOString().split("T")[0],
          sort_by: "release_date.desc" 
        } 
      }),
    ]);

    return {
      populares: populares.data.results || [],
      emAlta: emAlta.data.results || [],
      melhores: melhores.data.results || [],
      lancamentos: lancamentos.data.results || [],
    };
  } catch (error) {
    console.error("Erro no Axios:", error);
    throw error;
  }
}

async function fetchGeneros() {
  const response = await tmdb.get("/genre/movie/list");
  return response.data.genres || [];
}

function Filmes() {
  const [generos, setGeneros] = useState([]);
  const [generoSelecionado, setGeneroSelecionado] = useState("");
  const [filmes, setFilmes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGeneros().then(setGeneros).catch(console.error);
  }, []);

  useEffect(() => {
    async function carregar() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchFilmes(generoSelecionado);
        setFilmes(data);
      } catch (err) {
        setError("Não foi possível carregar os filmes. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [generoSelecionado]);

  return (
    <div className="bg-black min-h-screen pt-20 pb-10">
      <div className="px-4 md:px-8 mb-6">
        <h1 className="text-white text-3xl font-bold mb-4">Filmes</h1>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setGeneroSelecionado("")}
            className={`px-4 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
              generoSelecionado === ""
                ? "bg-red-600 text-white"
                : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"
            }`}
          >
            Todos
          </button>
          {generos.map((g) => (
            <button
              key={g.id}
              onClick={() => setGeneroSelecionado(g.id)}
              className={`px-4 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                generoSelecionado === g.id
                  ? "bg-red-600 text-white"
                  : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-white text-lg">Carregando...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-red-500 text-lg">{error}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Section title="Populares" movies={filmes.populares} />
          <Section title="Em Alta esta Semana" movies={filmes.emAlta} />
          <Section title="Mais Bem Avaliados" movies={filmes.melhores} />
          <Section title="Em Cartaz" movies={filmes.lancamentos} />
        </div>
      )}
    </div>
  );
}

export default Filmes;