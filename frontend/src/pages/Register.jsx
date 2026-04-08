import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";


function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    try {
      const res = await axios.post("http://localhost:5000/register", {
        email,
        password,
      });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro no registro");
    }
  };

  return (
    <>
      <div className="min-h-screen flex justify-center items-center bg-black">
        <div className="w-full max-w-md p-8 bg-neutral-900 rounded-xl shadow-lg text-center">
          {/* Logo */}
          <h1 className="text-3xl mb-4 font-bold">
            <span className="text-red-600">Cine</span>
            <span className="text-white">Find</span>
          </h1>

          <h2 className="text-white text-lg mb-6">CRIAR SUA CONTA</h2>

          {/* Email */}
          <div className="flex items-center bg-neutral-800 rounded-md px-3 py-2 mb-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-transparent text-white outline-none placeholder-gray-400"
            />
          </div>

          {/* Senha */}
          <div className="flex items-center bg-neutral-800 rounded-md px-3 py-2 mb-4">
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex-1 bg-transparent text-white outline-none placeholder-gray-400"
            />
          </div>

          {/* Botão */}
          <button
            onClick={handleRegister}
            className="w-full py-3 mt-4 bg-red-600 text-white font-bold rounded-md hover:bg-red-700 transition"
          >
            Registrar
          </button>

          {/* Footer */}
          <p className="mt-6 text-gray-400">
            Já tem conta?{" "}
            <Link to="/home">
              <span className="text-red-600 font-bold cursor-pointer">
                Entrar
              </span>
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default Register;
