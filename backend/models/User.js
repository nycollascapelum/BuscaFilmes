const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  foto: { type: String, default: "" }, // ✅ URL da foto de perfil
});

module.exports = mongoose.model("User", UserSchema);