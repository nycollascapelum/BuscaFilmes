import { useFavoritos } from "../context/FavoritosContext";
import { FaStar } from "react-icons/fa";
import { useState } from "react";
import MovieModal from "../components/MovieModal";
import { toast } from "react-toastify";

const IMG_URL = "https://image.tmdb.org/t/p/w500";

function FavoritoCard({ favorito }) {
  const [modalAberto, setModalAberto] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { toggleFavorito } = useFavoritos();

  const poster = favorito.poster ? `${IMG_URL}${favorito.poster}` : null;

  // ✅ Monta objeto com dados suficientes para o MovieModal buscar o resto
  const movie = {
    id: favorito.tmdbId,
    title: favorito.tipo === "movie" ? favorito.titulo : undefined,
    name: favorito.tipo === "tv" ? favorito.titulo : undefined,
    poster_path: favorito.poster,
    backdrop_path: favorito.poster, // usa o poster como fallback até o modal carregar o backdrop real
    overview: "",
  };

  return (
    <>
      <div
        className="cursor-pointer relative"
        onClick={() => setModalAberto(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative overflow-hidden rounded-md">
          {poster ? (
            <img
              src={poster}
              alt={favorito.titulo}
              className={`w-full object-cover rounded-md transition-transform duration-300 ${
                hovered ? "scale-105" : "scale-100"
              }`}
            />
          ) : (
            <div className="w-full h-48 bg-neutral-800 rounded-md flex flex-col items-center justify-center gap-2">
              <span className="text-4xl">🎬</span>
              <p className="text-gray-500 text-xs text-center px-2 line-clamp-2">
                {favorito.titulo}
              </p>
            </div>
          )}

          {/* Botão remover favorito */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorito(movie);
              toast.info("Filme removido dos favoritos", {
                icon: "🗑️", // Um ícone de lixeira ou coração partido
                position: "bottom-right",
                theme: "dark",
                style: {
                  background: "#2c3e50",
                  color: "#ecf0f1",
                  borderRadius: "8px",
                },
              });
            }}
            className="absolute top-2 right-2 bg-black/60 rounded-full p-1 hover:scale-110 transition-transform duration-200 z-10"
          >
            <FaStar size={16} className="text-yellow-400" />
          </button>

          {/* Nome no hover */}
          <div
            className={`absolute inset-0 rounded-md flex items-end transition-all duration-300 ${
              hovered ? "bg-black/50" : "bg-transparent"
            }`}
          >
            <p
              className={`text-white text-xs font-bold p-2 transition-opacity duration-300 line-clamp-2 ${
                hovered ? "opacity-100" : "opacity-0"
              }`}
            >
              {favorito.titulo}
            </p>
          </div>
        </div>
      </div>

      {modalAberto && (
        <MovieModal movie={movie} onClose={() => setModalAberto(false)} />
      )}
    </>
  );
}

function Favoritos() {
  const { favoritos } = useFavoritos();

  const filmes = favoritos.filter((f) => f.tipo === "movie");
  const series = favoritos.filter((f) => f.tipo === "tv");

  return (
    <div className="bg-black min-h-screen pt-20 pb-10 px-4 md:px-8">
      <h1 className="text-white text-3xl font-bold mb-8">Minha Lista</h1>

      {favoritos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <span className="text-6xl">⭐</span>
          <p className="text-gray-400 text-lg">Sua lista está vazia.</p>
          <p className="text-gray-600 text-sm">
            Clique na estrela nos filmes e séries para adicioná-los aqui.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {/* Filmes favoritos */}
          {filmes.length > 0 && (
            <div>
              <h2 className="text-white text-xl font-bold mb-4">Filmes</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
                {filmes.map((f) => (
                  <FavoritoCard key={f._id} favorito={f} />
                ))}
              </div>
            </div>
          )}

          {/* Séries favoritas */}
          {series.length > 0 && (
            <div>
              <h2 className="text-white text-xl font-bold mb-4">Séries</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
                {series.map((f) => (
                  <FavoritoCard key={f._id} favorito={f} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Favoritos;
