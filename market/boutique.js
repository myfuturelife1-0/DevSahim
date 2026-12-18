import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "../config.js";
import { cleanPhone, formatFcfa, orderTotal } from "./order-utils.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const byId = (id) => document.getElementById(id);
const title = byId("shop-title");
const description = byId("shop-desc");
const grid = byId("products-grid");
const section = byId("order-section");
const form = byId("order-form");
const quantity = byId("order-qty");
const feedback = byId("order-feedback");
let shop = null;
let selected = null;
let submitting = false;

function showMessage(message) {
  grid.replaceChildren();
  const p = document.createElement("p");
  p.textContent = message;
  grid.append(p);
}

function preview() {
  if (!selected) return;
  try {
    const total = orderTotal(selected.price_fcfa, Number(quantity.value));
    byId("order-summary").textContent = `Total estimé : ${formatFcfa(total)}`;
  } catch {
    byId("order-summary").textContent = "Saisissez une quantité de 1 à 100.";
  }
}

function openOrder(product) {
  if (submitting) return;
  selected = product;
  form.reset();
  form.querySelector('[type="submit"]').hidden = false;
  feedback.textContent = "";
  byId("order-selected-product").textContent = `${product.title} · ${formatFcfa(product.price_fcfa)}`;
  section.classList.remove("hidden");
  preview();
  byId("buyer-name").focus();
  section.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function productCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  if (product.image_url && /^https?:/i.test(product.image_url)) {
    const img = document.createElement("img");
    img.src = product.image_url;
    img.alt = product.title;
    img.loading = "lazy";
    img.style.cssText = "width:100%;height:150px;object-fit:cover;border-radius:10px";
    card.append(img);
  }
  const heading = document.createElement("h3");
  heading.textContent = product.title;
  const desc = document.createElement("p");
  desc.textContent = product.description || "";
  const price = document.createElement("div");
  price.className = "product-price";
  price.textContent = formatFcfa(product.price_fcfa);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "order-btn";
  button.textContent = "Commander";
  button.addEventListener("click", () => openOrder(product));
  card.append(heading, desc, price, button);
  return card;
}

async function loadShop() {
  const slug = new URLSearchParams(location.search).get("shop");
  if (!slug) {
    title.textContent = "Boutique introuvable";
    description.textContent = "Le lien de la boutique est incomplet.";
    return;
  }
  const { data, error } = await supabase.from("shops")
    .select("id,name,description,whatsapp_number,plan,plan_expires_at,is_featured")
    .eq("slug", slug).eq("is_active", true).single();
  if (error || !data) {
    title.textContent = "Boutique indisponible";
    description.textContent = "Cette boutique est introuvable ou temporairement inaccessible.";
    return;
  }
  shop = data;
  document.title = `${shop.name} — DevSahim Market`;
  title.textContent = shop.name;
  description.textContent = shop.description || "Bienvenue dans cette boutique.";
  const plan = shop.plan_expires_at && new Date(shop.plan_expires_at).getTime() < Date.now() ? "starter" : shop.plan;
  if (shop.is_featured || plan === "vip" || plan === "pro") {
    const badge = document.createElement("span");
    badge.className = "module-status active";
    badge.textContent = plan === "vip" ? "Boutique VIP" : plan === "pro" ? "Boutique Pro" : "En vedette";
    byId("shop-badge-area").replaceChildren(badge);
  }
  const result = await supabase.from("products").select("id,title,description,price_fcfa,image_url")
    .eq("shop_id", shop.id).eq("is_available", true).order("created_at", { ascending: false });
  if (result.error) return showMessage("Impossible de charger les produits pour le moment.");
  if (!result.data?.length) return showMessage("Aucun produit disponible pour le moment.");
  grid.replaceChildren(...result.data.map(productCard));
}

quantity.addEventListener("input", preview);
byId("cancel-order-btn").addEventListener("click", () => {
  if (submitting) return;
  selected = null;
  section.classList.add("hidden");
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selected || !shop || submitting) return;
  const name = byId("buyer-name").value.trim();
  const phone = byId("buyer-phone").value.trim();
  const count = Number(quantity.value);
  try {
    if (!name || cleanPhone(phone).length < 8) throw new Error("Vérifiez votre nom et votre numéro.");
    orderTotal(selected.price_fcfa, count);
  } catch (error) {
    feedback.textContent = error.message;
    return;
  }
  submitting = true;
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  feedback.textContent = "Enregistrement de la commande…";
  try {
    const { data, error } = await supabase.rpc("place_market_order", {
      p_product_id: String(selected.id), p_quantity: count, p_buyer_name: name, p_buyer_phone: phone
    });
    if (error) throw error;
    const total = data.total_amount_fcfa;
    feedback.textContent = "Commande enregistrée.";
    const digits = cleanPhone(shop.whatsapp_number);
    if (digits) {
      const message = `Bonjour ${shop.name}, je souhaite commander ${count} x ${selected.title}. Total : ${formatFcfa(total)}. Client : ${name} (${phone}).`;
      const link = document.createElement("a");
      link.href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = " Ouvrir WhatsApp";
      feedback.append(link);
    }
    form.reset();
    selected = null;
    submit.hidden = true;
  } catch {
    feedback.textContent = "Commande non enregistrée. Réessayez plus tard.";
  } finally {
    submitting = false;
    submit.disabled = false;
  }
});
loadShop().catch(() => {
  title.textContent = "Boutique indisponible";
  showMessage("Vérifiez votre connexion et réessayez.");
});
