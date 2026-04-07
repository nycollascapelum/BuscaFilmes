const express = require("express");
const cors = require("cors");
const User = require("./models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const perfilRoutes = require("./routes/perfil");
const favoritosRoutes = require("./routes/favoritos");

require("dotenv").config();

// ✅ Secret via variável de ambiente — nunca hardcode
const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  console.error("ERRO: JWT_SECRET não definido nas variáveis de ambiente.");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use("/favoritos", authMiddleware, favoritosRoutes);

// Conexão com MongoDB
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/CineFind")
  .then(() => console.log("MongoDB conectado"))
  .catch((err) => console.error("Erro ao conectar MongoDB:", err));

// ✅ Middleware de autenticação
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // formato: Bearer token

  if (!token) {
    return res.status(401).json({ message: "Token não fornecido" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Token inválido ou expirado" });
  }
}

// ✅ Validação básica de entrada
function validateEmailAndPassword(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email e senha são obrigatórios" });
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ message: "Email inválido" });
    return false;
  }

  if (password.length < 6) {
    res
      .status(400)
      .json({ message: "A senha deve ter pelo menos 6 caracteres" });
    return false;
  }

  return true;
}

// Registro
app.post("/register", async (req, res) => {
  if (!validateEmailAndPassword(req, res)) return;

  const { email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Usuário já existe" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    res
      .status(201)
      .json({ message: "Usuário registrado com sucesso", user: { email } });
  } catch (err) {
    console.error("Erro no registro:", err); // ✅ Log apenas no servidor
    res.status(500).json({ message: "Erro no servidor" }); // ✅ Sem expor detalhes ao cliente
  }
});

// Login
app.post("/login", async (req, res) => {
  if (!validateEmailAndPassword(req, res)) return;

  const { email, password } = req.body;
  console.log("Tentativa de login para:", email); // ✅ Log sem expor senha

  try {
    const user = await User.findOne({ email }); // ✅ Mensagem genérica para não revelar se o email existe ou não

    if (!user) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, SECRET, {
      expiresIn: "1h",
    });

    res.json({ message: "Login realizado com sucesso", token });
  } catch (err) {
    console.error("Erro no login:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Rotas de perfil protegidas
app.use("/perfil", authMiddleware, perfilRoutes);

// Iniciar servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
