/* Middleware de validação para verificar se o email e a senha estão presentes e são válidos.
 * Utilizado nas rotas de registro e login para garantir que os dados de entrada sejam adequados.
 */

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
    res.status(400).json({ message: "A senha deve ter pelo menos 6 caracteres" });
    return false;
  }

  return true;
}

module.exports = validateEmailAndPassword;