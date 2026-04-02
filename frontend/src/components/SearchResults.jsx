import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MovieModal from "./MovieModal";

const IMG_URL = "https://image.tmdb.org/t/p/w92";

function SearchResults({ results, onClose }) {
  const [movieSelecionado, setMovieSelecionado] = useState(null);

  if (!results.length) return null;

  return (
    <>
      {/* ✅ Lista desce com slide down */}
      <motion.div
        className="absolute top-full left-0 right-0 bg-neutral-900 border border-neutral-700 rounded-b-xl shadow-2xl max-h-96 overflow-y-auto z-50"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence>
          {results.map((item, i) => {
            const title = item.title || item.name;
            const tipo = item.media_type === "movie" ? "Filme" : "Série";
            const ano = (item.release_date || item.first_air_date || "").slice(0, 4);
            const poster = item.poster_path ? `${IMG_URL}${item.poster_path}` : null;

            return (
              <motion.div
                key={item.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-800 cursor-pointer transition-colors duration-150 border-b border-neutral-800 last:border-0"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setMovieSelecionado(item)}
              >
                {poster ? (
                  <img src={poster} alt={title} className="w-10 h-14 object-cover rounded flex-shrink-0" />
                ) : (
                  <div className="w-10 h-14 bg-neutral-700 rounded flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">🎬</span>
                  </div>
                )}

                <div className="flex flex-col min-w-0">
                  <p className="text-white text-sm font-medium truncate">{title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      tipo === "Filme" ? "bg-red-600/20 text-red-400" : "bg-blue-600/20 text-blue-400"
                    }`}>
                      {tipo}
                    </span>
                    {ano && <span className="text-gray-500 text-xs">{ano}</span>}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {movieSelecionado && (
        <MovieModal
          movie={movieSelecionado}
          onClose={() => setMovieSelecionado(null)}
        />
      )}
    </>
  );
}

export default SearchResults;