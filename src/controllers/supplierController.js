const db = require("../config/database");

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

function normalizeCnpj(value) {
  if (value === undefined || value === null) return null;
  const digits = String(value).replace(/\D/g, "");
  return digits.length ? digits : null;
}

function isValidCnpj(cnpj) {
  return typeof cnpj === "string" && /^\d{14}$/.test(cnpj);
}

function formatCnpj(cnpj) {
  const digits = normalizeCnpj(cnpj);
  if (!isValidCnpj(digits)) return cnpj;
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
}

function formatSupplierCnpj(supplier) {
  return {
    ...supplier,
    cnpj: formatCnpj(supplier.cnpj),
  };
}

exports.createSupplier = (req, res) => {
  const { name, cnpj, address, contact } = req.body;
  const normalizedCnpj = normalizeCnpj(cnpj);

  if (isBlank(name) || !isValidCnpj(normalizedCnpj)) {
    return res.status(400).json({
      error: "Nome e CNPJ são obrigatórios (CNPJ com 14 dígitos)",
    });
  }

  const sql = `INSERT INTO suppliers (name, cnpj, address, contact) VALUES (?, ?, ?, ?)`;

  db.run(sql, [name, normalizedCnpj, address, contact], function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.status(201).json(
      formatSupplierCnpj({
        id: this.lastID,
        name,
        cnpj: normalizedCnpj,
        address,
        contact,
      }),
    );
  });
};

exports.getAllSuppliers = (req, res) => {
  db.all(`SELECT * FROM suppliers`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(formatSupplierCnpj));
  });
};

exports.getSupplierById = (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM suppliers WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row)
      return res.status(404).json({ error: "Fornecedor não encontrado" });
    res.json(formatSupplierCnpj(row));
  });
};

exports.updateSupplier = (req, res) => {
  const { id } = req.params;
  const { name, cnpj, address, contact } = req.body;
  const normalizedCnpj = normalizeCnpj(cnpj);

  if (isBlank(name) || !isValidCnpj(normalizedCnpj)) {
    return res.status(400).json({
      error: "Nome e CNPJ são obrigatórios (CNPJ com 14 dígitos)",
    });
  }

  const sql = `UPDATE suppliers SET name = ?, cnpj = ?, address = ?, contact = ? WHERE id = ?`;

  db.run(sql, [name, normalizedCnpj, address, contact, id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "Fornecedor não encontrado" });
    res.json({
      message: "Fornecedor atualizado com sucesso",
      id: parseInt(id),
    });
  });
};

exports.deleteSupplier = (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM suppliers WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "Fornecedor não encontrado" });
    res.json({ message: "Fornecedor excluído com sucesso" });
  });
};
