import { useEffect, useState } from "react";
import Section from "../components/Section";

const API_KEY =import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

async function fetchFilmes(generoId = "") {
  const filtro = generoId ? `&with_genres=${generoId}` : "";

  const [populares, emAlta, melhores, lancamentos] = await Promise.all([
    fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&sort_by=popularity.desc${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&sort_by=vote_count.desc${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&sort_by=vote_average.desc&vote_count.gte=1000${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&primary_release_date.gte=2024-01-01&primary_release_date.lte=${new Date().toISOString().split("T")[0]}&sort_by=release_date.desc${filtro}`).then((r) => r.json()),
  ]);

  return {
    populares: populares.results || [],
    emAlta: emAlta.results || [],
    melhores: melhores.results || [],
    lancamentos: lancamentos.results || [],
  };
}

async function fetchGeneros() {
  const res = await fetch(
    `${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=pt-BR`
  );
  const data = await res.json();
  return data.genres || [];
}

function Filmes() {
  const [generos, setGeneros] = useState([]);
  const [generoSelecionado, setGeneroSelecionado] = useState("");
  const [filmes, setFilmes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Carrega gêneros uma vez
  useEffect(() => {
    fetchGeneros().then(setGeneros).catch(console.error);
  }, []);

  // ✅ Recarrega filmes quando o gênero muda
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
      {/* Título */}
      <div className="px-4 md:px-8 mb-6">
        <h1 className="text-white text-3xl font-bold mb-4">Filmes</h1>

        {/* ✅ Filtro por gênero */}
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

      {/* Conteúdo */}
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