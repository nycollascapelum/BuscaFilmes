const express = require("express");
const router = express.Router();
const Favorito = require("../models/Favorito");

// ✅ Listar favoritos do usuário
router.get("/", async (req, res) => {
  try {
    const favoritos = await Favorito.find({ userId: req.user.id }).sort({ adicionadoEm: -1 });
    res.json(favoritos);
  } catch (err) {
    console.error("Erro ao listar favoritos:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Adicionar favorito
router.post("/", async (req, res) => {
  const { tmdbId, tipo, titulo, poster } = req.body;

  if (!tmdbId || !tipo || !titulo) {
    return res.status(400).json({ message: "Dados incompletos" });
  }

  try {
    const favorito = new Favorito({
      userId: req.user.id,
      tmdbId,
      tipo,
      titulo,
      poster,
    });
    await favorito.save();
    res.status(201).json({ message: "Adicionado aos favoritos", favorito });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Já está nos favoritos" });
    }
    console.error("Erro ao adicionar favorito:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ Remover favorito
router.delete("/:tmdbId", async (req, res) => {
  try {
    await Favorito.findOneAndDelete({
      userId: req.user.id,
      tmdbId: req.params.tmdbId,
    });
    res.json({ message: "Removido dos favoritos" });
  } catch (err) {
    console.error("Erro ao remover favorito:", err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

module.exports = router;