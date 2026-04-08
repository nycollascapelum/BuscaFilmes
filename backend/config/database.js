/*Conexão com o banco de dados*/
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/CineFind"
    );
    console.log("MongoDB conectado");
  } catch (err) {
    console.error("Erro ao conectar MongoDB:", err);
    process.exit(1);
  }
};

connectDB();