import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";

const FavoritosContext = createContext();

export function FavoritosProvider({ children }) {
  const { user } = useAuth();
  const [favoritos, setFavoritos] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL;

  // ✅ Carrega favoritos ao logar
  useEffect(() => {
    if (!user) {
      setFavoritos([]);
      return;
    }

    async function carregar() {
      try {
        const res = await fetch(`${API_URL}/favoritos`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const data = await res.json();
        setFavoritos(Array.isArray(data) ? data : data.favoritos || []);
      } catch (err) {
        console.error("Erro ao carregar favoritos:", err);
      }
    }

    carregar();
  }, [user, API_URL]); // ✅ agora sem aviso

  // ✅ Verifica se já é favorito
  const isFavorito = (tmdbId) => favoritos.some((f) => f.tmdbId === tmdbId);

  // ✅ Adiciona favorito
  const addFavorito = async (movie) => {
    const tipo = movie.title ? "movie" : "tv";
    try {
      const res = await fetch(`${API_URL}/favoritos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          tmdbId: movie.id,
          tipo,
          titulo: movie.title || movie.name,
          poster: movie.poster_path || "",
          backdrop_path: movie.backdrop_path || "",
          overview: movie.overview || "",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFavoritos((prev) => [data.favorito, ...prev]);
      }
    } catch (err) {
      console.error("Erro ao adicionar favorito:", err);
    }
  };

  // ✅ Remove favorito
  const removeFavorito = async (tmdbId) => {
    try {
      await fetch(`${API_URL}/favoritos/${tmdbId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setFavoritos((prev) => prev.filter((f) => f.tmdbId !== tmdbId));
    } catch (err) {
      console.error("Erro ao remover favorito:", err);
    }
  };

  // ✅ Alterna favorito
  const toggleFavorito = (movie) => {
    if (isFavorito(movie.id)) {
      removeFavorito(movie.id);
    } else {
      addFavorito(movie);
    }
  };

  return (
    <FavoritosContext.Provider
      value={{ favoritos, isFavorito, toggleFavorito }}
    >
      {children}
    </FavoritosContext.Provider>
  );
}

export const useFavoritos = () => useContext(FavoritosContext);
