import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getPerfil, alterarEmail, alterarSenha, alterarFoto } from "../services/api";
import { CgProfile } from "react-icons/cg";
import { FiLogOut, FiMail, FiLock, FiCamera, FiCheck, FiX } from "react-icons/fi";

function Feedback({ message, type }) {
  if (!message) return null;
  return (
    <div className={`flex items-center gap-2 text-sm mt-1 ${type === "erro" ? "text-red-500" : "text-green-500"}`}>
      {type === "erro" ? <FiX size={14} /> : <FiCheck size={14} />}
      {message}
    </div>
  );
}

function InputField({ label, type = "text", value, onChange, disabled, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-gray-400 text-xs uppercase tracking-wider">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className="bg-neutral-800 text-white px-4 py-3 rounded-lg border border-neutral-700 focus:outline-none focus:border-red-600 disabled:opacity-50 transition-colors duration-200 text-sm"
      />
    </div>
  );
}

function Card({ icon, title, children }) {
  return (
    <div className="bg-neutral-900 rounded-xl p-6 flex flex-col gap-4 border border-neutral-800">
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
        <span className="text-red-600">{icon}</span>
        <h2 className="text-white font-bold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Profile() {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [perfil, setPerfil] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);

  // Email
  const [novoEmail, setNovoEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState({ message: "", type: "" });

  // Senha
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [senhaLoading, setSenhaLoading] = useState(false);
  const [senhaFeedback, setSenhaFeedback] = useState({ message: "", type: "" });

  // Foto
  const [fotoLoading, setFotoLoading] = useState(false);
  const [fotoFeedback, setFotoFeedback] = useState({ message: "", type: "" });
  const { atualizarFoto } = useAuth();

  // ✅ Carrega dados do perfil
  useEffect(() => {
    async function carregarPerfil() {
      try {
        const data = await getPerfil(user.token);
        setPerfil(data);
        setNovoEmail(data.email || "");
        setFotoPreview(data.foto || null);
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
      }
    }
    carregarPerfil();
  }, [user.token]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ✅ Converte arquivo para base64
  // ✅ Comprime e converte arquivo para base64
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setFotoFeedback({ message: "A imagem deve ter no máximo 10MB", type: "erro" });
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");

      // ✅ Redimensiona para no máximo 400x400 mantendo proporção
      const MAX = 400;
      let { width, height } = img;

      if (width > height) {
        if (width > MAX) { height = (height * MAX) / width; width = MAX; }
      } else {
        if (height > MAX) { width = (width * MAX) / height; height = MAX; }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      // ✅ Converte para base64 com qualidade 80%
      const base64 = canvas.toDataURL("image/jpeg", 0.8);
      setFotoPreview(base64);
      setFotoFeedback({ message: "", type: "" });
      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  // ✅ Salva foto no backend
  const handleAlterarFoto = async () => {
  if (!fotoPreview || fotoPreview === perfil?.foto) {
    setFotoFeedback({ message: "Selecione uma nova foto primeiro", type: "erro" });
    return;
  }

  setFotoLoading(true);
  setFotoFeedback({ message: "", type: "" });

  try {
    const data = await alterarFoto(fotoPreview); // 👈 remove user.token
    setFotoFeedback({ message: data.message, type: "sucesso" });
    atualizarFoto(fotoPreview); // 👈 atualiza contexto e localStorage direto
    setPerfil((prev) => ({ ...prev, foto: fotoPreview }));
  } catch (err) {
    setFotoFeedback({ message: err.message, type: "erro" });
  } finally {
    setFotoLoading(false);
  }
};

  const handleAlterarEmail = async () => {
    setEmailFeedback({ message: "", type: "" });
    setEmailLoading(true);
    try {
      const data = await alterarEmail(user.token, novoEmail);
      setEmailFeedback({ message: data.message, type: "sucesso" });
      login({ email: novoEmail, token: user.token });
    } catch (err) {
      setEmailFeedback({ message: err.message, type: "erro" });
    } finally {
      setEmailLoading(false);
    }
  };

  const handleAlterarSenha = async () => {
    setSenhaFeedback({ message: "", type: "" });

    if (novaSenha !== confirmarSenha) {
      setSenhaFeedback({ message: "As senhas não coincidem", type: "erro" });
      return;
    }
    if (novaSenha.length < 6) {
      setSenhaFeedback({ message: "A nova senha deve ter pelo menos 6 caracteres", type: "erro" });
      return;
    }

    setSenhaLoading(true);
    try {
      const data = await alterarSenha(user.token, senhaAtual, novaSenha);
      setSenhaFeedback({ message: data.message, type: "sucesso" });
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
    } catch (err) {
      setSenhaFeedback({ message: err.message, type: "erro" });
    } finally {
      setSenhaLoading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen pt-20 pb-10 px-4 md:px-8">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">

        {/* Header do perfil */}
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative">
            {fotoPreview ? (
              <img
                src={fotoPreview}
                alt="Foto de perfil"
                className="w-28 h-28 rounded-full object-cover border-4 border-red-600"
              />
            ) : (
              <CgProfile size={112} className="text-gray-500" />
            )}
            {/* ✅ Botão câmera para upload */}
            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 transition-colors duration-200"
            >
              <FiCamera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="text-center">
            <h1 className="text-white text-xl font-bold">{perfil?.email}</h1>
            <p className="text-gray-500 text-sm">Membro CineFind</p>
          </div>

          {/* ✅ Botão salvar foto aparece só quando há nova foto */}
          {fotoPreview && fotoPreview !== perfil?.foto && (
            <button
              onClick={handleAlterarFoto}
              disabled={fotoLoading}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors duration-200"
            >
              {fotoLoading ? "Salvando..." : "Salvar Nova Foto"}
            </button>
          )}
          <Feedback {...fotoFeedback} />
        </div>

        {/* Alterar email */}
        <Card icon={<FiMail size={18} />} title="Alterar Email">
          <InputField
            label="Novo email"
            type="email"
            value={novoEmail}
            onChange={(e) => setNovoEmail(e.target.value)}
            disabled={emailLoading}
            placeholder="seuemail@exemplo.com"
          />
          <button
            onClick={handleAlterarEmail}
            disabled={emailLoading}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors duration-200 text-sm"
          >
            {emailLoading ? "Salvando..." : "Salvar Email"}
          </button>
          <Feedback {...emailFeedback} />
        </Card>

        {/* Alterar senha */}
        <Card icon={<FiLock size={18} />} title="Alterar Senha">
          <InputField
            label="Senha atual"
            type="password"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            disabled={senhaLoading}
            placeholder="••••••••"
          />
          <InputField
            label="Nova senha"
            type="password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            disabled={senhaLoading}
            placeholder="••••••••"
          />
          <InputField
            label="Confirmar nova senha"
            type="password"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            disabled={senhaLoading}
            placeholder="••••••••"
          />
          <button
            onClick={handleAlterarSenha}
            disabled={senhaLoading}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors duration-200 text-sm"
          >
            {senhaLoading ? "Salvando..." : "Salvar Senha"}
          </button>
          <Feedback {...senhaFeedback} />
        </Card>

        {/* ✅ Botão logout com ícone */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full bg-neutral-900 hover:bg-red-600 border border-neutral-800 hover:border-red-600 text-white font-bold py-4 rounded-xl transition-all duration-200"
        >
          <FiLogOut size={20} />
          Sair da Conta
        </button>

      </div>
    </div>
  );
}

export default Profile;