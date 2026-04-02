const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../models/User");

// ✅ Buscar dados do perfil
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }
    res.json(user);
  } catch (err) {
    console.error("Erro ao buscar perfil:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Alterar email
router.put("/email", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email é obrigatório" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Email inválido" });
  }

  try {
    const emailExiste = await User.findOne({ email });
    if (emailExiste) {
      return res.status(400).json({ message: "Email já está em uso" });
    }

    await User.findByIdAndUpdate(req.user.id, { email });
    res.json({ message: "Email atualizado com sucesso", email });
  } catch (err) {
    console.error("Erro ao atualizar email:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Alterar senha
router.put("/senha", async (req, res) => {
  const { senhaAtual, novaSenha } = req.body;

  if (!senhaAtual || !novaSenha) {
    return res.status(400).json({ message: "Preencha todos os campos" });
  }

  if (novaSenha.length < 6) {
    return res.status(400).json({ message: "A nova senha deve ter pelo menos 6 caracteres" });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    const senhaCorreta = await bcrypt.compare(senhaAtual, user.password);
    if (!senhaCorreta) {
      return res.status(401).json({ message: "Senha atual incorreta" });
    }

    const hashedSenha = await bcrypt.hash(novaSenha, 10);
    await User.findByIdAndUpdate(req.user.id, { password: hashedSenha });

    res.json({ message: "Senha atualizada com sucesso" });
  } catch (err) {
    console.error("Erro ao atualizar senha:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Alterar foto de perfil
router.put("/foto", async (req, res) => {
  const { foto } = req.body;

  if (!foto) {
    return res.status(400).json({ message: "URL da foto é obrigatória" });
  }

  try {
    await User.findByIdAndUpdate(req.user.id, { foto });
    res.json({ message: "Foto atualizada com sucesso", foto });
  } catch (err) {
    console.error("Erro ao atualizar foto:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

module.exports = router;