import { api, demo } from "./data.js";
import { categories, escapeHtml as e, money, total, digits, safeImage } from "./domain.js";
import { icon, productArt } from "./visuals.js";

const app=document.getElementById("app");
const toast=document.getElementById("toast");
const themes=["light","dark","midnight"];
const themeNames=["Clair","Sombre","Minuit"];
let user=null, catalog={shops:[],products:[]}, filter="", category="", timer;
const route=()=>decodeURIComponent(location.hash.slice(1)||"home");
const go=path=>{ if(route()===path) render(); else location.hash=path; };
function notify(message) { toast.textContent=message; clearTimeout(timer); timer=setTimeout(()=>toast.textContent="",4000); }
function header() {
  const current=route().split("/")[0];
  const active=name=>current===name?" current":"";
  const theme=themes.includes(document.documentElement.dataset.theme)?document.documentElement.dataset.theme:"light";
  return `<header class="topbar"><div class="nav">
    <a class="brand" href="#home"><img src="./assets/logo.svg" alt=""><b>Dev<span>Sahim</span></b></a>
    <nav class="navlinks" aria-label="Navigation principale">
      <a class="navlink${active("home")}" href="#home">Accueil</a>
      <a class="navlink${active("market")}" href="#market">Market</a>
      <a class="navlink${active("shops")}" href="#shops">Boutiques</a>
      <a class="navlink${active("seller")}" href="#seller">Espace vendeur</a>
    </nav>
    <div class="navactions"><select class="theme-select" id="theme" aria-label="Thème">
      ${themes.map((t,i)=>`<option value="${t}" ${t===theme?"selected":""}>${themeNames[i]}</option>`).join("")}</select>
      <a class="btn primary" href="#${user?"account":"auth"}">${icon("user",17)} ${user?"Mon compte":"Connexion"}</a>
    </div></div></header>`;
}
function footer() {
  return `<footer class="footer"><span>© ${new Date().getFullYear()} DevSahim · Market africain</span><span>${demo?"Mode démonstration local":"Plateforme Market"} · <a href="#admin">Administration</a></span></footer>`;
}
function cards(products) {
  if (!products.length) return '<div class="empty">Aucun produit ne correspond à votre recherche.</div>';
  return `<div class="catalog">${products.map((p,i)=>{
    const shop=catalog.shops.find(s=>s.id===p.shop_id);
    const image=safeImage(p.image_url);
    const colors=["#e0e9ff","#e0f0f6","#ece5fb","#f7e5dc","#dfeee9"];
    const art=p.art || ({Audio:"head","Électronique":"phone",Informatique:"laptop",Mode:"bag",Accessoires:"watch"}[p.category]||"bag");
    return `<article class="card"><div class="card-art" style="--art:${colors[i%colors.length]}">
      ${image?`<img src="${e(image)}" alt="${e(p.title)}" loading="lazy">`:productArt(art)}
      <span class="tag">${e(p.category||"Accessoires")}</span></div>
      <div class="card-body"><a class="muted" href="#shop/${encodeURIComponent(shop?.slug||"")}">${e(shop?.name||"Boutique")}</a>
      <h3>${e(p.title)}</h3><div class="price">${money(p.price_fcfa)}</div>
      <button class="btn primary" data-order="${e(p.id)}">Commander ${icon("arrow",16)}</button></div></article>`;
  }).join("")}</div>`;
}
function home() {
  return `<section class="hero"><div class="hero-copy">
    <div class="eyebrow"><span class="dot"></span> ÉCOSYSTÈME DEVSAHIM</div>
    <h1>Le marché africain <span>connecté.</span></h1>
    <p>Découvrez les boutiques, explorez leurs produits et lancez votre activité sur DevSahim Market.</p>
    <div class="actions"><a class="btn accent" href="#market">Explorer le Market ${icon("arrow",17)}</a>
    <a class="btn secondary" href="#seller">${icon("shop",17)} Ouvrir ma boutique</a></div>
    </div><img class="hero-art" src="./assets/market-hero.svg" alt="Illustration d’une boutique numérique"></section>
    <section class="stats" aria-label="Aperçu du marché">
    ${[["shop",catalog.shops.length+" boutiques","Boutiques actives"],["box",catalog.products.length+" produits","Au catalogue"],["phone","WhatsApp","Contact direct"]].map(([ic,t,s])=>`<div class="stat"><div class="stat-icon">${icon(ic,22)}</div><div><strong>${e(t)}</strong><small>${e(s)}</small></div></div>`).join("")}</section>
    <section class="section"><div class="section-head"><div><h2>Explorer par catégorie</h2><p>Retrouvez rapidement ce qui vous intéresse.</p></div></div>
    <div class="categories">${categories.map(c=>`<button class="category" data-category="${e(c.name)}"><span class="category-icon">${icon(c.icon)}</span>${e(c.name)}</button>`).join("")}</div></section>
    <section class="section"><div class="section-head"><div><h2>Produits du Market</h2><p>Une sélection des articles disponibles.</p></div>
    <a class="textlink" href="#market">Tout voir ${icon("arrow",16)}</a></div>${cards(catalog.products.slice(0,4))}</section>`;
}
function market() {
  return `<div class="page-head"><div class="eyebrow muted">DEVSAHIM MARKET</div><h1 class="page-title">Catalogue</h1><p class="subtext">Explorez les produits des boutiques actives.</p></div>
  <div class="filters"><input id="search" type="search" placeholder="Rechercher un produit ou une boutique" aria-label="Rechercher" value="${e(filter)}">
  <select id="category" aria-label="Catégorie"><option value="">Toutes les catégories</option>${categories.map(c=>`<option ${category===c.name?"selected":""}>${e(c.name)}</option>`).join("")}</select></div>
  <div id="results">${filtered()}</div>`;
}
function filtered() {
  const q=filter.toLocaleLowerCase("fr");
  return cards(catalog.products.filter(p=>(!category || (p.category||"Accessoires")===category) &&
    [p.title,catalog.shops.find(s=>s.id===p.shop_id)?.name].some(v=>String(v||"").toLocaleLowerCase("fr").includes(q))));
}
function shopsPage() {
  return `<div class="page-head"><h1 class="page-title">Boutiques</h1><p class="subtext">Découvrez les vendeurs du Market.</p></div>
  <div class="split">${catalog.shops.map(s=>`<article class="panel stack"><span class="tag">${s.is_featured?"En vedette":"Boutique"}</span><h2>${e(s.name)}</h2>
  <p class="muted">${e(s.description||"Bienvenue dans cette boutique.")}</p><a class="textlink" href="#shop/${encodeURIComponent(s.slug)}">Visiter ${icon("arrow",16)}</a></article>`).join("")||'<p class="empty">Aucune boutique disponible.</p>'}</div>`;
}
function shopPage(slug) {
  const shop=catalog.shops.find(s=>s.slug===slug);
  if (!shop) return '<p class="empty">Boutique introuvable.</p>';
  return `<div class="page-head"><a class="textlink" href="#shops">← Boutiques</a><h1 class="page-title">${e(shop.name)}</h1><p class="subtext">${e(shop.description)}</p></div>
  ${cards(catalog.products.filter(p=>p.shop_id===shop.id))}`;
}
function authPage() {
  if (demo) return `<section class="panel narrow stack"><h1>Accès de démonstration</h1>
    <p class="notice">Les données sont enregistrées uniquement dans ce navigateur. Configurez Supabase pour les comptes réels.</p>
    <button class="btn primary" data-demo="seller">Entrer comme vendeur</button>
    <button class="btn" data-demo="admin">Entrer comme administrateur</button></section>`;
  return `<section class="panel narrow stack"><h1>Mon compte</h1><p class="subtext">Connectez-vous ou créez votre compte vendeur.</p>
    <form id="auth-form"><label>E-mail<input name="email" type="email" required autocomplete="email"></label>
    <label>Mot de passe<input name="password" type="password" minlength="6" autocomplete="current-password"></label>
    <button class="btn primary" name="action" value="login">Se connecter</button>
    <button class="btn" name="action" value="register">Créer un compte</button>
    <button class="btn" name="action" value="reset" formnovalidate>Mot de passe oublié</button></form></section>`;
}
function account() {
  if (!user) return authPage();
  return `<section class="panel narrow stack"><h1>Mon compte</h1><p>${e(user.email)}</p>
  <a class="btn primary" href="#seller">Espace vendeur</a>${user.role==="admin"?'<a class="btn" href="#admin">Administration</a>':""}
  <button class="btn" id="logout">Se déconnecter</button></section>`;
}
async function seller() {
  if (!user) return authPage();
  const {shop,products,orders}=await api.seller();
  if (!shop) return `<section class="panel narrow stack"><h1>Créer ma boutique</h1><form id="shop-form">
    <label>Nom<input name="name" maxlength="120" required></label><label>Description<textarea name="description" maxlength="1000"></textarea></label>
    <label>WhatsApp avec indicatif<input name="phone" type="tel" required placeholder="+228…"></label>
    <button class="btn primary">Créer la boutique</button></form></section>`;
  return `<div class="page-head"><h1 class="page-title">Espace vendeur</h1><p class="subtext">${e(shop.name)} · ${e(shop.plan)}</p>
  <a class="textlink" href="#shop/${encodeURIComponent(shop.slug)}">Voir ma boutique ${icon("arrow",16)}</a></div>
  <div class="split"><section class="panel stack"><h2>Ajouter un produit</h2><form id="product-form">
  <label>Nom<input name="title" maxlength="160" required></label><label>Prix en FCFA<input name="price" type="number" min="1" max="1000000000" step="1" required></label>
  <label>Catégorie<select name="category">${categories.map(c=>`<option>${e(c.name)}</option>`).join("")}</select></label>
  <label>Description<textarea name="description" maxlength="1000"></textarea></label>
  <label>URL de l’image<input name="image" type="url" placeholder="https://…"></label><button class="btn primary">Publier</button></form></section>
  <section class="panel stack"><h2>Mes produits</h2>${products.map(p=>`<div class="list-item"><div><strong>${e(p.title)}</strong><p class="muted">${money(p.price_fcfa)}</p></div>
  <button class="btn" data-delete="${e(p.id)}">Supprimer</button></div>`).join("")||'<p class="muted">Aucun produit.</p>'}</section></div>
  <section class="panel stack section"><h2>Commandes reçues</h2>${orders.map(o=>`<div class="list-item"><div><strong>${e(o.buyer_name)}</strong>
  <p class="muted">${e(o.buyer_phone)} · ${e(o.quantity)} article(s) · ${money(o.total_amount_fcfa)} · ${e(o.status)}</p></div>
  ${o.status==="pending"?`<div class="row"><button class="btn primary" data-status="confirmed" data-id="${e(o.id)}">Confirmer</button><button class="btn" data-status="cancelled" data-id="${e(o.id)}">Annuler</button></div>`:""}</div>`).join("")||'<p class="muted">Aucune commande.</p>'}</section>`;
}
async function adminPage() {
  if (user?.role!=="admin") return '<section class="panel narrow stack"><h1>Administration</h1><p>Accès réservé aux administrateurs.</p><a class="btn primary" href="#auth">Connexion</a></section>';
  const shops=await api.admin();
  return `<div class="page-head"><h1 class="page-title">Administration</h1><p class="subtext">Gestion des boutiques et des formules.</p></div>
  <section class="panel stack">${shops.map(s=>`<div class="list-item"><div><strong>${e(s.name)}</strong><p class="muted">${e(s.slug)} · ${s.is_active?"Active":"Inactive"}</p></div>
  <div class="row"><select aria-label="Formule" data-plan="${e(s.id)}">${["starter","pro","vip"].map(p=>`<option ${p===s.plan?"selected":""}>${p}</option>`).join("")}</select>
  <button class="btn" data-feature="${e(s.id)}" data-value="${!s.is_featured}">${s.is_featured?"Retirer de la une":"Mettre en avant"}</button>
  <button class="btn" data-active="${e(s.id)}" data-value="${!s.is_active}">${s.is_active?"Désactiver":"Activer"}</button></div></div>`).join("")}</section>`;
}
let generation=0;
async function render() {
  const version=++generation;
  app.innerHTML=header()+`<main class="wrap" id="main"><p class="muted">Chargement…</p></main>`+footer();
  const main=document.getElementById("main");
  try {
    const path=route();
    let content;
    if (new URLSearchParams(location.search).get("mode")==="reset") content='<section class="panel narrow stack"><h1>Nouveau mot de passe</h1><form id="reset-form"><label>Mot de passe<input name="password" type="password" minlength="6" required></label><button class="btn primary">Enregistrer</button></form></section>';
    else if (path==="home") content=home();
    else if (path==="market") content=market();
    else if (path==="shops") content=shopsPage();
    else if (path.startsWith("shop/")) content=shopPage(decodeURIComponent(path.slice(5)));
    else if (path==="auth") content=authPage();
    else if (path==="account") content=account();
    else if (path==="seller") content=await seller();
    else if (path==="admin") content=await adminPage();
    else content='<p class="empty">Page introuvable. <a href="#home">Retour à l’accueil</a></p>';
    if (version===generation) main.innerHTML=content;
  } catch (error) { if (version===generation) main.innerHTML=`<p class="empty">${e(error.message||"Chargement impossible.")}</p>`; }
}
async function refresh() { [user,catalog]=await Promise.all([api.session(),api.catalog()]); await render(); }
function orderDialog(id) {
  const p=catalog.products.find(x=>x.id===id); if (!p) return;
  const shop=catalog.shops.find(s=>s.id===p.shop_id);
  const dialog=document.createElement("dialog");
  dialog.className="panel narrow";
  dialog.innerHTML=`<form id="order-form" class="stack"><h2>Commander</h2><p>${e(p.title)} · ${money(p.price_fcfa)}</p>
    <label>Votre nom<input name="name" maxlength="120" required></label>
    <label>Téléphone<input name="phone" type="tel" required></label>
    <label>Quantité<input name="quantity" type="number" min="1" max="100" step="1" value="1" required></label>
    <strong id="order-total">${money(p.price_fcfa)}</strong>
    <button class="btn primary">Enregistrer la commande</button><button class="btn" type="button" id="close-dialog">Fermer</button></form>`;
  document.body.append(dialog); dialog.showModal();
  dialog.addEventListener("close",()=>dialog.remove());
  dialog.querySelector("#close-dialog").onclick=()=>dialog.close();
  const form=dialog.querySelector("form");
  form.quantity.oninput=()=>{ try { dialog.querySelector("#order-total").textContent=money(total(Number(p.price_fcfa),Number(form.quantity.value))); } catch { dialog.querySelector("#order-total").textContent="Quantité invalide"; } };
  form.onsubmit=async ev=>{
    ev.preventDefault(); const button=form.querySelector("button"); button.disabled=true;
    try {
      const fd=new FormData(form), count=Number(fd.get("quantity"));
      total(Number(p.price_fcfa),count);
      const result=await api.order(id,count,String(fd.get("name")).trim(),String(fd.get("phone")).trim());
      dialog.innerHTML=`<div class="stack"><h2>Commande enregistrée</h2><p>${money(result.total_amount_fcfa)}</p>
      ${digits(shop?.whatsapp_number)?'<a class="btn primary" id="wa" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>':""}
      <button class="btn" id="done">Terminer</button></div>`;
      const wa=dialog.querySelector("#wa");
      if (wa) wa.href="https://wa.me/"+digits(shop.whatsapp_number)+"?text="+encodeURIComponent(`Bonjour, commande de ${count} × ${p.title}. Total : ${money(result.total_amount_fcfa)}. Nom : ${fd.get("name")}.`);
      dialog.querySelector("#done").onclick=()=>dialog.close();
    } catch (error) { notify(error.message); button.disabled=false; }
  };
}
document.addEventListener("change",async ev=>{
  const el=ev.target;
  if (el.id==="theme") { document.documentElement.dataset.theme=el.value; localStorage.setItem("ds-theme",el.value); }
  if (el.id==="category") { category=el.value; document.getElementById("results").innerHTML=filtered(); }
  if (el.dataset.plan) await update(()=>api.updateShop(el.dataset.plan,{plan:el.value}));
});
document.addEventListener("input",ev=>{ if (ev.target.id==="search") { filter=ev.target.value; document.getElementById("results").innerHTML=filtered(); } });
async function update(fn) { try { await fn(); await refresh(); notify("Modification enregistrée."); } catch(error) { notify(error.message); await render(); } }
document.addEventListener("click",async ev=>{
  const el=ev.target.closest("button"); if (!el) return;
  if (el.dataset.category) { category=el.dataset.category; filter=""; go("market"); }
  if (el.dataset.order) orderDialog(el.dataset.order);
  if (el.dataset.demo) { await api.auth(el.dataset.demo); await refresh(); go(el.dataset.demo==="admin"?"admin":"seller"); }
  if (el.id==="logout") { await api.logout(); await refresh(); go("home"); }
  if (el.dataset.delete && confirm("Supprimer ce produit ?")) await update(()=>api.deleteProduct(el.dataset.delete));
  if (el.dataset.status) await update(()=>api.updateOrder(el.dataset.id,el.dataset.status));
  if (el.dataset.feature) await update(()=>api.updateShop(el.dataset.feature,{is_featured:el.dataset.value==="true"}));
  if (el.dataset.active) await update(()=>api.updateShop(el.dataset.active,{is_active:el.dataset.value==="true"}));
});
document.addEventListener("submit",async ev=>{
  const form=ev.target;
  if (!["auth-form","shop-form","product-form","reset-form"].includes(form.id)) return;
  ev.preventDefault(); const fd=new FormData(form), button=ev.submitter;
  if (button) button.disabled=true;
  try {
    if (form.id==="auth-form") {
      const action=button?.value||"login";
      if (action==="reset" && !String(fd.get("email")).includes("@")) throw new Error("Saisissez un e-mail valide.");
      const message=await api.auth(action,fd.get("email"),fd.get("password")); notify(message);
      await refresh(); if (user) go("seller");
    } else if (form.id==="shop-form") {
      await api.createShop(String(fd.get("name")).trim(),fd.get("description"),fd.get("phone")); await refresh(); notify("Boutique créée.");
    } else if (form.id==="product-form") {
      const {shop}=await api.seller();
      if (fd.get("image") && !safeImage(fd.get("image"))) throw new Error("URL d’image invalide.");
      await api.addProduct(shop.id,String(fd.get("title")).trim(),Number(fd.get("price")),fd.get("description"),safeImage(fd.get("image")),fd.get("category"));
      await refresh(); notify("Produit publié.");
    } else {
      await api.resetPassword(fd.get("password")); history.replaceState(null,"",location.pathname+"#account"); await refresh(); notify("Mot de passe modifié.");
    }
  } catch(error) { notify(error.message||"Une erreur est survenue."); }
  finally { if (button) button.disabled=false; }
});
window.addEventListener("hashchange",()=>{ window.scrollTo(0,0); render(); });
refresh().catch(error=>{ app.innerHTML=header()+`<main class="wrap"><p class="empty">${e(error.message)}</p></main>`+footer(); });
