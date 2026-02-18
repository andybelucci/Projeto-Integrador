const express = require("express");

const productRoutes = require("./routes/productRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const associationRoutes = require("./routes/associationRoutes");

require("./config/database");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API Projeto Integrador ativa" });
});

app.use("/", productRoutes);
app.use("/", supplierRoutes);
app.use("/", associationRoutes);

app.use("/api", productRoutes);
app.use("/api", supplierRoutes);
app.use("/api", associationRoutes);

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
