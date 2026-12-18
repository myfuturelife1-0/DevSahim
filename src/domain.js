export const categories = [
  { name: "Électronique", icon: "phone" }, { name: "Informatique", icon: "laptop" },
  { name: "Audio", icon: "head" }, { name: "Mode", icon: "bag" }, { name: "Accessoires", icon: "watch" }
];
export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
}
export function total(price, quantity) {
  if (!Number.isSafeInteger(price) || price < 1 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100 || !Number.isSafeInteger(price * quantity)) throw new Error("Prix ou quantité invalide.");
  return price * quantity;
}
export const money = n => new Intl.NumberFormat("fr-FR").format(Number(n)) + " FCFA";
export const digits = s => String(s || "").replace(/\D/g, "");
export function safeImage(s) {
  try { const url = new URL(s); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; } catch { return ""; }
}
export function slugify(s) {
  return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "boutique";
}
