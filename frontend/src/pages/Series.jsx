import { useEffect, useState } from "react";
import Section from "../components/Section";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

async function fetchSeries(generoId = "") {
  const filtro = generoId ? `&with_genres=${generoId}` : "";

  const [populares, emAlta, melhores, hoje] = await Promise.all([
    fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=pt-BR&sort_by=popularity.desc${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=pt-BR&sort_by=vote_count.desc${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=pt-BR&sort_by=vote_average.desc&vote_count.gte=500${filtro}`).then((r) => r.json()),
    fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=pt-BR&air_date.lte=${new Date().toISOString().split("T")[0]}&sort_by=first_air_date.desc${filtro}`).then((r) => r.json()),
  ]);

  return {
    populares: populares.results || [],
    emAlta: emAlta.results || [],
    melhores: melhores.results || [],
    hoje: hoje.results || [],
  };
}

async function fetchGeneros() {
  const res = await fetch(
    `${BASE_URL}/genre/tv/list?api_key=${API_KEY}&language=pt-BR`
  );
  const data = await res.json();
  return data.genres || [];
}

function Series() {
  const [generos, setGeneros] = useState([]);
  const [generoSelecionado, setGeneroSelecionado] = useState("");
  const [series, setSeries] = useState({});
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
        const data = await fetchSeries(generoSelecionado);
        setSeries(data);
      } catch (err) {
        setError("Não foi possível carregar as séries. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [generoSelecionado]);

  return (
    <div className="bg-black min-h-screen pt-20 pb-10">
      <div className="px-4 md:px-8 mb-6">
        <h1 className="text-white text-3xl font-bold mb-4">Séries</h1>

        {/* Filtro por gênero */}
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
          <Section title="Populares" movies={series.populares} />
          <Section title="Mais Assistidas" movies={series.emAlta} />
          <Section title="Mais Bem Avaliadas" movies={series.melhores} />
          <Section title="Lançamentos" movies={series.hoje} />
        </div>
      )}
    </div>
  );
}

export default Series;