export function formatFcfa(amount) {
  return `${Number(amount).toLocaleString("fr-FR")} FCFA`;
}

export function cleanPhone(phone) {
  return String(phone || "").replace(/[^0-9]/g, "");
}

export function orderTotal(unitPrice, quantity) {
  const price = Number(unitPrice);
  const count = Number(quantity);
  if (!Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(count) || count < 1 || count > 100 || !Number.isSafeInteger(price * count)) {
    throw new RangeError("Prix ou quantité invalide.");
  }
  return price * count;
}
