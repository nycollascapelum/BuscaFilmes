import { motion } from "framer-motion";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="bg-black min-h-screen flex flex-col items-center justify-center text-center px-4">
      <motion.div
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Número 404 */}
        <motion.h1
          className="text-9xl font-bold"
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          <span className="text-red-600">4</span>
          <span className="text-white">0</span>
          <span className="text-red-600">4</span>
        </motion.h1>

        <div className="flex flex-col gap-2">
          <h2 className="text-white text-2xl font-bold">Página não encontrada</h2>
          <p className="text-gray-400 text-sm max-w-sm">
            A página que você está procurando não existe ou foi removida.
          </p>
        </div>

        <div className="flex gap-4">
          <Link
            to="/home"
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-lg transition-colors duration-200"
          >
            Ir para Home
          </Link>
          <Link
            to="/filmes"
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold px-6 py-3 rounded-lg transition-colors duration-200"
          >
            Ver Filmes
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default NotFound;