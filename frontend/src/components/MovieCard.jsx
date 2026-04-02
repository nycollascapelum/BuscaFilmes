import { useState } from "react";
import { motion } from "framer-motion";
import { FiStar } from "react-icons/fi";
import { FaStar } from "react-icons/fa";
import MovieModal from "./MovieModal";
import { useFavoritos } from "../context/FavoritosContext";

const IMG_URL = "https://image.tmdb.org/t/p/w500";

function MovieCard({ movie, index = 0 }) {
  const [modalAberto, setModalAberto] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { isFavorito, toggleFavorito } = useFavoritos();

  const title = movie.title || movie.name;
  const favorito = isFavorito(movie.id);
  const poster = movie.poster_path ? `${IMG_URL}${movie.poster_path}` : null;

  return (
    <>
      {/* ✅ Fade + slide ao carregar com delay baseado no index */}
      <motion.div
        className="flex-shrink-0 w-32 sm:w-40 md:w-44 cursor-pointer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
        onClick={() => setModalAberto(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative overflow-hidden rounded-md">
          {poster ? (
            <motion.img
              src={poster}
              alt={title}
              className="w-full object-cover rounded-md"
              animate={{ scale: hovered ? 1.05 : 1 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <motion.div
              className="w-full h-48 sm:h-56 md:h-64 bg-neutral-800 rounded-md flex flex-col items-center justify-center gap-2"
              animate={{ scale: hovered ? 1.05 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-4xl">🎬</span>
              <p className="text-gray-500 text-xs text-center px-2 line-clamp-2">{title}</p>
            </motion.div>
          )}

          {/* Botão favorito */}
          <motion.button
            onClick={(e) => { e.stopPropagation(); toggleFavorito(movie); }}
            className="absolute top-2 right-2 bg-black/60 rounded-full p-1 z-10"
            whileTap={{ scale: 1.3 }}
            whileHover={{ scale: 1.2 }}
          >
            {favorito ? (
              <FaStar size={16} className="text-yellow-400" />
            ) : (
              <FiStar size={16} className="text-white" />
            )}
          </motion.button>

          {/* Nome no hover */}
          <motion.div
            className="absolute inset-0 rounded-md flex items-end"
            animate={{ backgroundColor: hovered ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0)" }}
            transition={{ duration: 0.3 }}
          >
            <motion.p
              className="text-white text-xs font-bold p-2 line-clamp-2"
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {title}
            </motion.p>
          </motion.div>
        </div>
      </motion.div>

      {modalAberto && (
        <MovieModal movie={movie} onClose={() => setModalAberto(false)} />
      )}
    </>
  );
}

export default MovieCard;