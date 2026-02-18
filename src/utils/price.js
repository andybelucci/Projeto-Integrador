function roundToCents(value) {
  return Math.round(value * 100) / 100;
}

function normalizePrice(value) {
  if (value === undefined || value === null) return null;

  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) return null;
    return roundToCents(value);
  }

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const withoutCurrency = trimmed.replace(/R\$/gi, "").replace(/\s/g, "");

  let normalized;
  if (withoutCurrency.includes(",")) {
    normalized = withoutCurrency.replace(/\./g, "").replace(",", ".");
  } else {
    normalized = withoutCurrency;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;

  return roundToCents(parsed);
}

function formatPriceBRL(value) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatProductPrice(product) {
  return {
    ...product,
    price: formatPriceBRL(product.price),
  };
}

module.exports = {
  normalizePrice,
  formatPriceBRL,
  formatProductPrice,
};
