import { api, demo } from "./data.js";
import { escapeHtml as e, money } from "./domain.js";
import { MONTHLY_TARGET, revenuePlan } from "./revenue.js";

const app=document.getElementById("admin-app");
function message(text) {
  const toast=document.getElementById("toast");
  toast.textContent=text;
  clearTimeout(message.timer);
  message.timer=setTimeout(()=>toast.textContent="",4000);
}
async function render() {
  const user=await api.session();
  if (user?.role!=="admin") {
    if (user) await api.logout();
    app.innerHTML=`<section class="panel narrow stack"><h1>Administration DevSahim</h1>
      <p class="subtext">Accès réservé aux administrateurs autorisés.</p>
      ${demo?'<button class="btn primary" id="demo-admin">Accès démo</button>':`<form id="admin-login">
        <label>E-mail<input name="email" type="email" required autocomplete="email"></label>
        <label>Mot de passe<input name="password" type="password" required autocomplete="current-password"></label>
        <button class="btn primary">Se connecter</button></form>`}
      <a class="textlink" href="../">Retour à DevSahim</a></section>`;
    return;
  }
  const shops=await api.admin();
  let report=null;
  try { report=await api.monthlyReport(); } catch { /* Migration non appliquée. */ }
  const plan=revenuePlan(5000);
  app.innerHTML=`<div class="page-head"><h1 class="page-title">Administration DevSahim</h1>
    <p class="subtext">${e(user.email)}</p><button class="btn" id="logout-admin">Se déconnecter</button></div>
    <section class="panel stack"><h2>Objectif mensuel</h2>
      <strong class="price">${money(MONTHLY_TARGET)}</strong>
      ${report?`<p class="muted">Mois UTC ${e(report.month_utc)} · ${e(report.confirmed_orders)} commande(s) confirmée(s)</p>
        <progress max="${MONTHLY_TARGET}" value="${Math.min(MONTHLY_TARGET,Number(report.commission_fcfa)||0)}" aria-label="Progression des commissions"></progress>
        <p>Commissions théoriques · ${money(report.commission_fcfa)} sur ${money(report.sales_fcfa)} de ventes confirmées.</p>`:
        '<p class="notice">Rapport indisponible. Vérifiez la migration 03-admin-report.sql.</p>'}
      <p class="notice">Les commissions calculées ne prouvent pas un encaissement. Vérifiez les paiements auprès des vendeurs.</p>
      <label>Panier moyen estimé en FCFA<input id="average-order" type="number" min="1" step="1" value="5000"></label>
      <p id="plan-result">À 8 %, objectif de ${money(plan.sales)} de ventes, soit environ ${plan.orders} commandes.</p>
    </section>
    <section class="panel stack"><h2>Boutiques DevMarket</h2>
    ${shops.map(s=>`<div class="list-item"><div><strong>${e(s.name)}</strong><p class="muted">${e(s.slug)}</p></div>
      <div class="row"><select aria-label="Formule" data-plan="${e(s.id)}">${["starter","pro","vip"].map(p=>`<option ${p===s.plan?"selected":""}>${p}</option>`).join("")}</select>
      <button class="btn" data-feature="${e(s.id)}" data-value="${!s.is_featured}">${s.is_featured?"Retirer de la une":"Mettre en avant"}</button>
      <button class="btn" data-active="${e(s.id)}" data-value="${!s.is_active}">${s.is_active?"Désactiver":"Activer"}</button></div></div>`).join("")||'<p class="muted">Aucune boutique.</p>'}</section>`;
}
async function run(fn) {
  try { await fn(); await render(); } catch(error) { message(error.message||"Accès impossible."); }
}
app.addEventListener("submit",ev=>{
  if (ev.target.id!=="admin-login") return;
  ev.preventDefault();
  const data=new FormData(ev.target);
  run(async()=>{
    await api.auth("login",data.get("email"),data.get("password"));
    if ((await api.session())?.role!=="admin") { await api.logout(); throw new Error("Accès refusé."); }
  });
});
app.addEventListener("click",ev=>{
  const el=ev.target.closest("button"); if (!el) return;
  if (el.id==="logout-admin") run(()=>api.logout());
  if (el.id==="demo-admin") run(()=>api.auth("admin"));
  if (el.dataset.feature) run(()=>api.updateShop(el.dataset.feature,{is_featured:el.dataset.value==="true"}));
  if (el.dataset.active) run(()=>api.updateShop(el.dataset.active,{is_active:el.dataset.value==="true"}));
});
app.addEventListener("change",ev=>{
  if (ev.target.dataset.plan) run(()=>api.updateShop(ev.target.dataset.plan,{plan:ev.target.value}));
});
app.addEventListener("input",ev=>{
  if (ev.target.id!=="average-order") return;
  const result=document.getElementById("plan-result");
  try {
    const plan=revenuePlan(Number(ev.target.value));
    result.textContent=`À 8 %, objectif de ${money(plan.sales)} de ventes, soit environ ${plan.orders} commandes.`;
  } catch { result.textContent="Saisissez un panier moyen valide."; }
});
render().catch(error=>message(error.message));
