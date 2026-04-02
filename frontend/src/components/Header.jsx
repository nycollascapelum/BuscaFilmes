import { Link, useLocation } from "react-router-dom";
import { CgProfile } from "react-icons/cg";
import { FiMenu, FiX, FiSearch } from "react-icons/fi";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../hooks/useAuth";
import SearchResults from "./SearchResults";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const navLinks = [
  { to: "/home", label: "Home" },
  { to: "/filmes", label: "Filmes" },
  { to: "/series", label: "Séries" },
  { to: "/favoritos", label: "Minha Lista" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);
  const location = useLocation();
  const { user } = useAuth();

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  // ✅ Fechar menu ao trocar de rota
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setQuery("");
    setResults([]);
  }, [location.pathname]);

  // ✅ Fechar com ESC
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setQuery("");
        setResults([]);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // ✅ Travar scroll quando menu mobile aberto
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // ✅ Fechar busca ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setQuery("");
        setResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Busca em tempo real com debounce
  const buscar = useCallback(async (q) => {
    if (!q.trim() || q.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `${BASE_URL}/search/multi?api_key=${API_KEY}&language=pt-BR&query=${encodeURIComponent(q)}`,
      );
      const data = await res.json();
      const filtrados = (data.results || [])
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .slice(0, 8);
      setResults(filtrados);
    } catch (err) {
      console.error("Erro na busca:", err);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => buscar(query), 400);
    return () => clearTimeout(timer);
  }, [query, buscar]);

  return (
    <header className="bg-black text-white w-full fixed top-0 left-0 z-50">
      <div className="flex justify-between items-center px-4 py-2">
        {/* Logo */}
        <Link to="/home" className="flex items-center flex-shrink-0">
          <span className="text-red-600 font-bold text-2xl">Cine</span>
          <span className="text-white font-bold text-2xl">Find</span>
        </Link>

        {/* Botão hamburguer mobile */}
        {!isAuthPage && (
          <button
            className="md:hidden text-white focus:outline-none ml-auto z-50"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        )}

        {/* Desktop nav */}
        {!isAuthPage && (
          <div className="hidden md:flex gap-6 items-center">
            <nav className="flex gap-6 items-center">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="hover:text-red-600 text-base transition-colors duration-200"
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* ✅ Barra de pesquisa desktop */}
            <div ref={searchRef} className="relative">
              {searchOpen ? (
                <div className="relative">
                  <input
                    autoFocus
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar filmes e séries..."
                    className="bg-neutral-800 text-white text-sm px-4 py-2 pr-10 rounded-full border border-neutral-700 focus:outline-none focus:border-red-600 w-64 transition-all duration-200"
                  />
                  <FiSearch
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  {searching && (
                    <p className="absolute top-full left-0 right-0 bg-neutral-900 text-gray-400 text-sm px-4 py-3 rounded-b-xl border border-neutral-700">
                      Buscando...
                    </p>
                  )}
                  <SearchResults
                    results={results}
                    onClose={() => {
                      setSearchOpen(false);
                      setQuery("");
                      setResults([]);
                    }}
                  />
                </div>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex items-center text-white hover:text-red-600 transition-colors duration-200"
                  aria-label="Abrir busca"
                >
                  <FiSearch size={22} />
                </button>
              )}
            </div>

            <Link
              to="/profile"
              className="hover:text-red-600 transition-colors duration-200"
            >
              {user?.foto ? (
                <img
                  src={user.foto}
                  alt="Perfil"
                  className="w-9 h-9 rounded-full object-cover border-2 border-red-600"
                />
              ) : (
                <CgProfile size={36} />
              )}
            </Link>
          </div>
        )}
      </div>

      {/* Menu mobile */}
      {!isAuthPage && (
        <>
          {menuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
              onClick={() => setMenuOpen(false)}
            />
          )}

          <div
            className={`md:hidden fixed top-0 right-0 h-full w-2/3 bg-neutral-900 py-6 flex flex-col items-center gap-6 transform transition-transform duration-300 ease-in-out z-40 ${
              menuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* ✅ Busca mobile */}
            <div className="w-full px-4 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar..."
                className="bg-neutral-800 text-white text-sm px-4 py-2 pr-10 rounded-full border border-neutral-700 focus:outline-none focus:border-red-600 w-full"
              />
              <FiSearch
                className="absolute right-7 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              {query.length >= 2 && (
                <div className="mt-1">
                  <SearchResults
                    results={results}
                    onClose={() => {
                      setMenuOpen(false);
                      setQuery("");
                      setResults([]);
                    }}
                  />
                </div>
              )}
            </div>

            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="hover:text-red-600 text-base transition-colors duration-200"
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}

            <Link
              to="/profile"
              className="hover:text-red-600 transition-colors duration-200"
              onClick={() => setMenuOpen(false)}
            >
              {user?.foto ? (
                <img
                  src={user.foto}
                  alt="Perfil"
                  className="w-8 h-8 rounded-full object-cover border-2 border-red-600"
                />
              ) : (
                <CgProfile size={30} />
              )}
            </Link>
          </div>
        </>
      )}
    </header>
  );
}

export default Header;
