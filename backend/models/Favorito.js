const mongoose = require("mongoose");

const FavoritoSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tmdbId: { type: Number, required: true },
  tipo: { type: String, enum: ["movie", "tv"], required: true },
  titulo: { type: String, required: true },
  poster: { type: String, default: "" },
  adicionadoEm: { type: Date, default: Date.now },
});

// ✅ Garante que o usuário não favorita o mesmo item duas vezes
FavoritoSchema.index({ userId: 1, tmdbId: 1 }, { unique: true });

module.exports = mongoose.model("Favorito", FavoritoSchema);