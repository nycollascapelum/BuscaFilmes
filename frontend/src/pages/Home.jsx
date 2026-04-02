import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import Section from "../components/Section";
import { fetchHome } from "../services/tmdb";

function Home() {
  const [populares, setPopulares] = useState([]);
  const [emAlta, setEmAlta] = useState([]);
  const [lancamentos, setLancamentos] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function carregarDados() {
      try {
        const { populares, emAlta, lancamentos, series } = await fetchHome();

        setPopulares(populares);
        setEmAlta(emAlta);
        setLancamentos(lancamentos);
        setSeries(series);
      } catch (err) {
        console.error("Erro:", err);
        setError("Não foi possível carregar os filmes. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white text-lg">Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  return (
   <div className="bg-black min-h-screen pb-10 overflow-y-auto">
      {/* ✅ Passa os populares para o Banner fazer o carrossel */}
      <Banner movies={populares.slice(0, 8)} />
      <div className="mt-6">
        <Section title="Populares" movies={populares} />
        <Section title="Em Alta" movies={emAlta} />
        <Section title="Lançamentos" movies={lancamentos} />
        <Section title="Séries Populares" movies={series} />
      </div>
    </div>
  );
}

export default Home;