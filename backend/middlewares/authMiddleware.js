/*
 * Middleware de autenticação para proteger rotas que requerem autenticação.
 * Verifica o token JWT presente no cabeçalho Authorization e decodifica as informações do usuário.
 * Se o token for válido, as informações do usuário são anexadas ao objeto req para uso posterior.
 * Se o token for inválido ou ausente, retorna uma resposta de erro apropriada.
 */

const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
  console.error("ERRO: JWT_SECRET não definido nas variáveis de ambiente.");
  process.exit(1);
}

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

module.exports = authMiddleware;