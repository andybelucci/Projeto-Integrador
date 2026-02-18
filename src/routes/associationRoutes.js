const express = require("express");
const router = express.Router();
const associationController = require("../controllers/associationController");

// Associar produto e fornecedor
router.post("/associate", associationController.associateProductSupplier);

// Remover associação
router.delete(
  "/associate/:product_id/:supplier_id",
  associationController.disassociateProductSupplier,
);

// Consultar relações
router.get(
  "/product/:product_id/suppliers",
  associationController.getSuppliersByProduct,
);
router.get(
  "/supplier/:supplier_id/products",
  associationController.getProductsBySupplier,
);

module.exports = router;
