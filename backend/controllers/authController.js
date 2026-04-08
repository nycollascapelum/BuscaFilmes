const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const validateEmailAndPassword = require("../middlewares/validateAuth");

const SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!REFRESH_SECRET) {
  console.error("ERRO: JWT_REFRESH_SECRET não definido nas variáveis de ambiente.");
  process.exit(1);
}

// Gera os dois tokens
function generateTokens(user) {
  const token = jwt.sign(
    { id: user._id, email: user.email },
    SECRET,
    { expiresIn: "1h" }
  );

  const refreshToken = jwt.sign(
    { id: user._id, email: user.email },
    REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  return { token, refreshToken };
}

// POST /register
async function register(req, res) {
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

    res.status(201).json({
      message: "Usuário registrado com sucesso",
      user: { email },
    });
  } catch (err) {
    console.error("Erro no registro:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
}

// POST /login
async function login(req, res) {
  if (!validateEmailAndPassword(req, res)) return;

  const { email, password } = req.body;
  console.log("Tentativa de login para:", email);

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    const { token, refreshToken } = generateTokens(user);

    // Salva o refreshToken no banco (para poder invalidar depois)
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ message: "Login realizado com sucesso", token, refreshToken });
  } catch (err) {
    console.error("Erro no login:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
}

// POST /refresh
async function refresh(req, res) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token não fornecido" });
  }

  try {
    // Verifica se o token é válido
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    // Busca o usuário e confere se o token bate com o salvo no banco
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: "Refresh token inválido" });
    }

    // Gera novos tokens (rotação de refresh token)
    const { token: newToken, refreshToken: newRefreshToken } = generateTokens(user);

    // Atualiza o refreshToken no banco
    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({ token: newToken, refreshToken: newRefreshToken });
  } catch (err) {
    console.error("Erro no refresh:", err);
    return res.status(403).json({ message: "Refresh token expirado ou inválido" });
  }
}

// POST /logout
async function logout(req, res) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token não fornecido" });
  }

  try {
    // Invalida o refreshToken no banco
    const user = await User.findOne({ refreshToken });
    if (user) {
      user.refreshToken = null;
      await user.save();
    }

    res.json({ message: "Logout realizado com sucesso" });
  } catch (err) {
    console.error("Erro no logout:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
}

module.exports = { register, login, refresh, logout };