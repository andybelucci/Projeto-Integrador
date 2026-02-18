const db = require("../config/database");
const { formatProductPrice } = require("../utils/price");

// Associar produto a fornecedor
exports.associateProductSupplier = (req, res) => {
  const { product_id, supplier_id } = req.body;

  if (!product_id || !supplier_id) {
    return res
      .status(400)
      .json({ error: "product_id e supplier_id são obrigatórios" });
  }

  const sql = `INSERT INTO product_suppliers (product_id, supplier_id) VALUES (?, ?)`;

  db.run(sql, [product_id, supplier_id], function (err) {
    if (err) {
      if (err.message.includes("UNIQUE constraint")) {
        return res.status(400).json({ error: "Esta associação já existe" });
      }
      if (err.message.includes("FOREIGN KEY")) {
        return res
          .status(400)
          .json({ error: "Produto ou fornecedor não encontrado" });
      }
      return res.status(400).json({ error: err.message });
    }
    res.status(201).json({
      message: "Associação criada com sucesso",
      id: this.lastID,
      product_id,
      supplier_id,
    });
  });
};

// Remover associação
exports.disassociateProductSupplier = (req, res) => {
  const { product_id, supplier_id } = req.params;

  const sql = `DELETE FROM product_suppliers WHERE product_id = ? AND supplier_id = ?`;

  db.run(sql, [product_id, supplier_id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "Associação não encontrada" });
    res.json({ message: "Associação removida com sucesso" });
  });
};

// Listar fornecedores de um produto
exports.getSuppliersByProduct = (req, res) => {
  const { product_id } = req.params;

  const sql = `
    SELECT s.* FROM suppliers s
    INNER JOIN product_suppliers ps ON s.id = ps.supplier_id
    WHERE ps.product_id = ?
  `;

  db.all(sql, [product_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

// Listar produtos de um fornecedor
exports.getProductsBySupplier = (req, res) => {
  const { supplier_id } = req.params;

  const sql = `
    SELECT p.* FROM products p
    INNER JOIN product_suppliers ps ON p.id = ps.product_id
    WHERE ps.supplier_id = ?
  `;

  db.all(sql, [supplier_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(formatProductPrice));
  });
};
