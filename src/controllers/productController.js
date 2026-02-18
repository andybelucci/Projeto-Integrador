const db = require("../config/database");
const { normalizePrice, formatProductPrice } = require("../utils/price");

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

function isMissing(value) {
  return value === undefined || value === null;
}

function normalizeBarcode(value) {
  if (isMissing(value)) return null;
  return String(value).trim();
}

function isValidBarcode(value) {
  return typeof value === "string" && /^\d{8,14}$/.test(value);
}

exports.createProduct = (req, res) => {
  const { name, description, descricao, descption, price, barcode } = req.body;
  const normalizedDescription = description ?? descricao ?? descption;
  const normalizedBarcode = normalizeBarcode(barcode);
  const normalizedPrice = normalizePrice(price);

  if (
    isBlank(name) ||
    isBlank(normalizedDescription) ||
    isMissing(normalizedBarcode) ||
    normalizedPrice === null
  ) {
    return res.status(400).json({
      error: "name, description, price e barcode são obrigatórios",
    });
  }

  if (!isValidBarcode(normalizedBarcode)) {
    return res.status(400).json({
      error: "barcode deve conter apenas números (8 a 14 dígitos)",
    });
  }

  const sql = `INSERT INTO products (name, description, price, barcode) VALUES (?, ?, ?, ?)`;

  db.run(
    sql,
    [name, normalizedDescription, normalizedPrice, normalizedBarcode],
    function (err) {
      if (err) {
        if (
          err.message.includes("UNIQUE constraint") &&
          err.message.includes("barcode")
        ) {
          return res.status(400).json({ error: "barcode já cadastrado" });
        }
        return res.status(400).json({ error: err.message });
      }
      res.status(201).json(
        formatProductPrice({
          id: this.lastID,
          name,
          description: normalizedDescription,
          price: normalizedPrice,
          barcode: normalizedBarcode,
        }),
      );
    },
  );
};

exports.getAllProducts = (req, res) => {
  db.all(`SELECT * FROM products`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(formatProductPrice));
  });
};

exports.getProductById = (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM products WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(formatProductPrice(row));
  });
};

exports.updateProduct = (req, res) => {
  const { id } = req.params;
  const { name, description, descricao, descption, price, barcode } = req.body;
  const normalizedDescription = description ?? descricao ?? descption;

  if (
    isMissing(name) &&
    isMissing(normalizedDescription) &&
    isMissing(price) &&
    isMissing(barcode)
  ) {
    return res.status(400).json({
      error: "Informe ao menos um campo para atualizar",
    });
  }

  db.get(
    `SELECT * FROM products WHERE id = ?`,
    [id],
    (findErr, currentProduct) => {
      if (findErr) return res.status(500).json({ error: findErr.message });
      if (!currentProduct)
        return res.status(404).json({ error: "Produto não encontrado" });

      const updatedName = isMissing(name) ? currentProduct.name : name;
      const updatedDescription = isMissing(normalizedDescription)
        ? currentProduct.description
        : normalizedDescription;
      const updatedPrice = isMissing(price)
        ? currentProduct.price
        : normalizePrice(price);
      const updatedBarcode = isMissing(barcode)
        ? currentProduct.barcode
        : normalizeBarcode(barcode);

      if (
        isBlank(updatedName) ||
        isBlank(updatedDescription) ||
        !isValidBarcode(updatedBarcode) ||
        updatedPrice === null
      ) {
        return res.status(400).json({
          error:
            "name, description, price e barcode devem ser válidos (barcode com 8 a 14 dígitos)",
        });
      }

      const sql = `UPDATE products SET name = ?, description = ?, price = ?, barcode = ? WHERE id = ?`;

      db.run(
        sql,
        [updatedName, updatedDescription, updatedPrice, updatedBarcode, id],
        function (err) {
          if (err) {
            if (
              err.message.includes("UNIQUE constraint") &&
              err.message.includes("barcode")
            ) {
              return res.status(400).json({ error: "barcode já cadastrado" });
            }
            return res.status(400).json({ error: err.message });
          }
          res.json(
            formatProductPrice({
              message: "Produto atualizado com sucesso",
              id: parseInt(id),
              name: updatedName,
              description: updatedDescription,
              price: updatedPrice,
              barcode: updatedBarcode,
            }),
          );
        },
      );
    },
  );
};

exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM products WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "Produto não encontrado" });
    res.json({ message: "Produto excluído com sucesso" });
  });
};
