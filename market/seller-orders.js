import { formatFcfa } from "./order-utils.js";

export function createOrderManager(supabase) {
  const panel = document.getElementById("seller-orders");
  const list = document.getElementById("seller-orders-list");
  const message = document.getElementById("seller-orders-message");
  let shopId;

  async function load() {
    if (!shopId) return;
    message.textContent = "Chargement…";
    list.replaceChildren();
    const { data, error } = await supabase.rpc("market_seller_orders", { p_shop_id: String(shopId) });
    if (error) {
      message.textContent = "Impossible de charger les commandes.";
      return;
    }
    message.textContent = data.length ? "" : "Aucune commande pour le moment.";
    for (const order of data) {
      const item = document.createElement("li");
      item.className = "shop-banner";
      const text = document.createElement("p");
      text.textContent = `Commande ${order.id} · ${order.buyer_name} · ${order.buyer_phone} · ${order.quantity} article(s) · ${formatFcfa(order.total_amount_fcfa)} · ${order.status}`;
      item.append(text);
      if (order.status === "pending") {
        for (const [status, label] of [["confirmed", "Confirmer"], ["cancelled", "Annuler"]]) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "btn-blue";
          button.textContent = label;
          button.addEventListener("click", async () => {
            for (const control of item.querySelectorAll("button")) control.disabled = true;
            const { error } = await supabase.rpc("market_update_order", { p_order_id: String(order.id), p_status: status });
            if (error) {
              message.textContent = "Impossible de modifier cette commande.";
              for (const control of item.querySelectorAll("button")) control.disabled = false;
            } else await load();
          });
          item.append(button);
        }
      }
      list.append(item);
    }
  }
  document.getElementById("refresh-orders").addEventListener("click", load);
  return (id) => {
    shopId = id;
    panel.classList.remove("hidden");
    load();
  };
}
