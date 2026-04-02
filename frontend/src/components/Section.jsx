import { useRef, useState } from "react";
import MovieCard from "./MovieCard";

function Section({ title, movies }) {
  const carouselRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  if (!movies || !movies.length) return null;

  // ✅ Mouse drag (desktop)
  const onMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  const onMouseUp = () => setIsDragging(false);
  const onMouseLeave = () => setIsDragging(false);

  // ✅ Touch (mobile)
  const onTouchStart = (e) => {
    setStartX(e.touches[0].pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };

  const onTouchMove = (e) => {
    const x = e.touches[0].pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  // ✅ Botões de navegação
  const scrollPrev = () => {
    carouselRef.current.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollNext = () => {
    carouselRef.current.scrollBy({ left: 300, behavior: "smooth" });
  };

  return (
    <div className="mb-8 relative group">
      <h2 className="text-white text-xl font-bold mb-3 px-4 md:px-8">
        {title}
      </h2>

      {/* Botão anterior */}
      <button
        onClick={scrollPrev}
        className="hidden md:flex absolute left-0 top-1/2 translate-y-2 z-10 bg-black/70 hover:bg-black text-white w-8 h-16 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      >
        ‹
      </button>

      {/* Carrosel */}
      <div
        ref={carouselRef}
        className={`flex gap-3 overflow-x-auto px-4 md:px-8 pb-2 scrollbar-hide select-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {/* Botão próximo */}
      <button
        onClick={scrollNext}
        className="hidden md:flex absolute right-0 top-1/2 translate-y-2 z-10 bg-black/70 hover:bg-black text-white w-8 h-16 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      >
        ›
      </button>
    </div>
  );
}

export default Section;