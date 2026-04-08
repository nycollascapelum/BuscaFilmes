/*Ponto de entrada da aplicacao*/

const express = require("express");
const cors = require("cors");
const app = express();

require("dotenv").config();
require("./config/database");

const authRoutes = require("./routes/authRoutes");
const perfilRoutes = require("./routes/perfil");
const favoritosRoutes = require("./routes/favoritos");
const authMiddleware = require("./middlewares/authMiddleware");

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Rotas públicas
app.use("/", authRoutes);

// Rotas protegidas
app.use("/perfil", authMiddleware, perfilRoutes);
app.use("/favoritos", authMiddleware, favoritosRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
