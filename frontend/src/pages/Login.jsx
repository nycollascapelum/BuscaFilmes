import { useState } from "react";
import { useNavigate, Link, data } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginRequest } from "../services/api";
import { toast } from "react-toastify";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Preencha todos os campos.");
      return;
    }

    setLoading(true);

    try {
      const data = await loginRequest(email, password);
      if (!data) {
        toast.error("Usuário ou senha incorretos");
        return;
      }
      // Só chega aqui se o data e o token existirem
      login({ email, token: data.token });
      toast.success("Login realizado com sucesso!");
      navigate("/home");
    } catch (err) {
      // Se a sua API retorna 401 para senha errada, o erro cai aqui
      toast.error(
        err.response?.data?.message || err.message || "Erro de conexão",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white">
      <div className="bg-neutral-900 text-white p-8 rounded-lg shadow-lg w-full max-w-md">
        {/* Logo */}
        <h1 className="text-4xl font-bold mb-6 text-center">
          <span className="text-red-600">Cine</span>
          <span className="text-white">Find</span>
        </h1>

        <h2 className="text-2xl font-bold mb-2 text-center">Login</h2>
        <p className="text-center text-gray-400 mb-6">
          Entre na sua conta para continuar
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            className="p-2 rounded text-black"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Senha"
            className="p-2 rounded text-black"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />

          {/* ✅ Feedback visual de carregamento */}
          <button
            type="submit"
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 rounded w-full transition-opacity duration-200"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-4">
          Não tem conta?{" "}
          <Link to="/register" className="text-red-600 hover:underline">
            Crie sua conta
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
