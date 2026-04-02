import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchTrailer } from "../services/tmdb";
import TrailerModal from "./TrailerModal";
import { CgPlayButtonO } from "react-icons/cg";
const BACKDROP_URL = "https://image.tmdb.org/t/p/original";

function Banner({ movies }) {
  const [atual, setAtual] = useState(0);
  const [trailerKey, setTrailerKey] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  useEffect(() => {
    if (!movies || movies.length === 0) return;
    const intervalo = setInterval(() => {
      setAtual((prev) => (prev + 1) % movies.length);
    }, 6000);
    return () => clearInterval(intervalo);
  }, [movies]);

  if (!movies || movies.length === 0) return null;

  const movie = movies[atual];
  const backdrop = movie.backdrop_path ? `${BACKDROP_URL}${movie.backdrop_path}` : null;
  const title = movie.title || movie.name;
  const overview = movie.overview ? movie.overview.slice(0, 150) + "..." : "";

  const handleAssistir = async () => {
    setLoadingTrailer(true);
    try {
      const type = movie.title ? "movie" : "tv";
      const key = await fetchTrailer(movie.id, type);
      if (key) { setTrailerKey(key); setModalAberto(true); }
      else alert("Trailer não disponível para este título.");
    } catch (err) {
      alert("Erro ao buscar trailer. Tente novamente.");
    } finally {
      setLoadingTrailer(false);
    }
  };

  return (
    <>
      <div className="relative w-full h-[50vh] overflow-hidden">
        {/* ✅ Transição suave entre imagens do banner */}
        <AnimatePresence mode="wait">
          {backdrop && (
            <motion.img
              key={atual}
              src={backdrop}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover object-top"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.8 }}
            />
          )}
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />

        {/* ✅ Conteúdo do banner com animação ao trocar */}
        <AnimatePresence mode="wait">
          <motion.div
            key={atual}
            className="absolute bottom-0 left-0 px-4 md:px-8 pb-10 max-w-xl z-10"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold mb-2 drop-shadow-lg">
              {title}
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mb-4 hidden sm:block drop-shadow">
              {overview}
            </p>
            <motion.button
              onClick={handleAssistir}
              disabled={loadingTrailer}
              className=" flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded transition-colors duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CgPlayButtonO size={22} />
              {loadingTrailer ? "Carregando..." : " Assistir Trailer"}
            </motion.button>
          </motion.div>
        </AnimatePresence>

        {/* Indicadores */}
        <div className="absolute bottom-4 right-4 flex gap-2 z-10">
          {movies.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setAtual(i)}
              className={`h-2 rounded-full transition-colors duration-300 ${
                i === atual ? "bg-red-600" : "bg-gray-500"
              }`}
              animate={{ width: i === atual ? 16 : 8 }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>
      </div>

      {modalAberto && (
        <TrailerModal trailerKey={trailerKey} onClose={() => setModalAberto(false)} />
      )}
    </>
  );
}

export default Banner;