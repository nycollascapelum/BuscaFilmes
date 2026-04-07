import { useEffect, useState } from "react";
import { createPortal } from "react-dom"; // 1. Importação necessária
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiStar } from "react-icons/fi";
import { CgPlayButtonO } from "react-icons/cg";
import TrailerModal from "./TrailerModal";
import { fetchTrailer } from "../services/tmdb";
import { useFavoritos } from "../context/FavoritosContext";

const BACKDROP_URL = "https://image.tmdb.org/t/p/original";
const PROFILE_URL = "https://image.tmdb.org/t/p/w185";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

async function fetchMovieDetails(id, type) {
  const [details, credits] = await Promise.all([
    fetch(
      `https://api.themoviedb.org/3/${type}/${id}?api_key=${API_KEY}&language=pt-BR`,
    ).then((r) => r.json()),
    fetch(
      `https://api.themoviedb.org/3/${type}/${id}/credits?api_key=${API_KEY}&language=pt-BR`,
    ).then((r) => r.json()),
  ]);
  return { details, credits };
}

function MovieModal({ movie, onClose }) {
  const [details, setDetails] = useState(null);
  const [elenco, setElenco] = useState([]);
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerAberto, setTrailerAberto] = useState(false);
  const [loadingTrailer, setLoadingTrailer] = useState(false);
  const [loading, setLoading] = useState(true);
  const type = movie.title ? "movie" : "tv";
  const { isFavorito, toggleFavorito } = useFavoritos();
  const favorito = isFavorito(movie.id);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    async function carregar() {
      try {
        const { details, credits } = await fetchMovieDetails(movie.id, type);
        setDetails(details);
        setElenco(credits.cast?.slice(0, 8) || []);
      } catch (err) {
        console.error("Erro ao carregar detalhes:", err);
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [movie.id, type]);

  const handleTrailer = async () => {
    setLoadingTrailer(true);
    try {
      const key = await fetchTrailer(movie.id, type);
      if (key) {
        setTrailerKey(key);
        setTrailerAberto(true);
      } else alert("Trailer não disponível para este título.");
    } catch (err) {
      alert("Erro ao buscar trailer.");
    } finally {
      setLoadingTrailer(false);
    }
  };

  const title = details?.title || details?.name || movie.title || movie.name;
  const backdrop = details?.backdrop_path
    ? `${BACKDROP_URL}${details.backdrop_path}`
    : movie.backdrop_path
      ? `${BACKDROP_URL}${movie.backdrop_path}`
      : null;

  const ano = (details?.release_date || details?.first_air_date || "").slice(
    0,
    4,
  );
  const nota = details?.vote_average?.toFixed(1);
  const generos = details?.genres
    ?.slice(0, 3)
    .map((g) => g.name)
    .join(" • ");
  const duracao = details?.runtime
    ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}min`
    : details?.episode_run_time?.[0]
      ? `${details.episode_run_time[0]}min por ep.`
      : null;

  // 2. Criamos o conteúdo do modal em uma constante
  const modalContent = (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 touch-none" // Adicionado z-index maior e touch-none
        style={{ touchAction: "none" }} // Impede gestos do navegador
        // Bloqueia qualquer tentativa de clique/arraste de chegar no fundo
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onDragStart={(e) => e.preventDefault()}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Overlay */}
        <motion.div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Modal Card */}
        <motion.div
          className="relative z-[10000] bg-neutral-900 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()} // Impede que o clique no conteúdo feche o modal ou arraste o fundo
          initial={{ opacity: 0, scale: 0.85, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 40 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Botão fechar */}
          <motion.button
            onClick={onClose}
            className="absolute top-3 right-3 z-20 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 transition-colors duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FiX size={20} />
          </motion.button>

          {backdrop && (
            <div className="relative w-full h-48 sm:h-64 overflow-hidden rounded-t-xl">
              <motion.img
                src={backdrop}
                alt={title}
                className="w-full h-full object-cover object-top"
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent" />
            </div>
          )}
          <div className="p-6 flex flex-col gap-4">
            {loading ? (
              <motion.p className="text-gray-400 text-center">
                Carregando...
              </motion.p>
            ) : (
              <motion.div className="flex flex-col gap-4">
                <div>
                  <h2 className="text-white text-2xl font-bold mb-1">
                    {title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400 mb-2">
                    {ano && <span>{ano}</span>}
                    {duracao && <span>• {duracao}</span>}

                    {nota && (
                      <>
                        {/* Exibe a nota com o separador igual aos outros */}
                        <span>• {nota}</span>

                        {/* Botão de favorito agindo como span */}
                        <motion.span
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorito(movie);
                          }}
                          className="z-10 cursor-pointer inline-flex items-center justify-center p-1"
                          whileTap={{ scale: 0.9 }} // Efeito de clique mais natural
                          whileHover={{ scale: 1.2 }}
                        >
                          {favorito ? (
                            <FiStar
                              size={16}
                              className="text-yellow-400"
                              fill="currentColor"
                            />
                          ) : (
                            <FiStar
                              size={16}
                              className="text-white"
                              fill="none"
                            />
                          )}
                        </motion.span>
                      </>
                    )}
                  </div>
                  {generos && (
                    <p className="text-red-500 text-sm font-medium">
                      {generos}
                    </p>
                  )}
                </div>

                {details?.overview && (
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {details.overview}
                  </p>
                )}

                <motion.button
                  onClick={handleTrailer}
                  disabled={loadingTrailer}
                  className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 rounded"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <CgPlayButtonO size={22} />
                  {loadingTrailer ? "Carregando..." : "Assistir Trailer"}
                </motion.button>

                {elenco.length > 0 && (
                  <div>
                    <h3 className="text-white font-bold mb-3">
                      Elenco Principal
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                      {elenco.map((ator, i) => (
                        <motion.div
                          key={ator.id}
                          className="flex-shrink-0 w-16 text-center"
                        >
                          {ator.profile_path ? (
                            <img
                              src={`${PROFILE_URL}${ator.profile_path}`}
                              alt={ator.name}
                              className="w-16 h-16 rounded-full object-cover mx-auto mb-1 border border-neutral-700"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-neutral-700 mx-auto mb-1 flex items-center justify-center">
                              <span className="text-gray-500 text-xs">?</span>
                            </div>
                          )}
                          <p className="text-white text-xs font-medium line-clamp-2">
                            {ator.name}
                          </p>
                          <p className="text-gray-500 text-xs line-clamp-1">
                            {ator.character}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {trailerAberto && (
        <TrailerModal
          trailerKey={trailerKey}
          onClose={() => setTrailerAberto(false)}
        />
      )}
    </AnimatePresence>
  );

  // 3. Retornamos o Portal para o body
  return createPortal(
    trailerAberto ? (
      <TrailerModal
        trailerKey={trailerKey}
        onClose={() => setTrailerAberto(false)}
      />
    ) : (
      modalContent
    ),
    document.body,
  );
}
export default MovieModal;
