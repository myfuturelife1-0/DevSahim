import { config } from "./config.js";
import { digits, slugify, total } from "./domain.js";

export const demo = !config.supabaseUrl || !config.supabaseKey;
const key = "devsahim-demo-v2";
const initial = () => ({
  session: null,
  shops: [
    { id:"s1", owner_id:"demo-seller", name:"Tech Horizon", slug:"tech-horizon", description:"Équipements et accessoires numériques.", whatsapp_number:"22890000000", plan:"pro", is_featured:true, is_active:true },
    { id:"s2", owner_id:"demo-shop2", name:"Maison Kéo", slug:"maison-keo", description:"Accessoires et articles de mode.", whatsapp_number:"22891000000", plan:"starter", is_featured:false, is_active:true }
  ],
  products: [
    ["Casque Bluetooth Studio","Audio",18000,"head","s1"], ["Smartphone Nova","Électronique",85000,"phone","s1"],
    ["Ordinateur portable Air","Informatique",245000,"laptop","s1"], ["Sac urbain Sienna","Mode",22000,"bag","s2"],
    ["Montre connectée Pulse","Accessoires",32000,"watch","s2"]
  ].map(([title, category, price_fcfa, art, shop_id], i) => ({ id:"p"+i, title, category, price_fcfa, art, shop_id, description:"Disponible sur commande.", is_available:true }))
  , orders: []
});
function read() { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : initial(); } catch { return initial(); } }
function write(state) { localStorage.setItem(key, JSON.stringify(state)); }
const uid = () => crypto.randomUUID();
let client;
async function db() {
  if (!client) {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const adminArea = /\/admin(?:\/index\.html|\/)?$/.test(location.pathname);
    client = createClient(config.supabaseUrl, config.supabaseKey, adminArea
      ? { auth: { storageKey: "devsahim-admin-auth" } }
      : {});
  }
  return client;
}
function unwrap(result) { if (result.error) throw new Error(result.error.message); return result.data; }
export const api = {
  async session() {
    if (demo) return read().session;
    const c = await db(); const data = unwrap(await c.auth.getSession());
    if (!data.session) return null;
    const profile = unwrap(await c.from("profiles").select("role").eq("id",data.session.user.id).single());
    return { id:data.session.user.id, email:data.session.user.email, role:profile.role };
  },
  async auth(action, email, password) {
    if (demo) {
      const state = read();
      const admin = action === "admin";
      state.session = { id:admin ? "demo-admin" : "demo-seller", email:admin ? "admin@demo.local" : "vendeur@demo.local", role:admin ? "admin" : "user" };
      write(state); return "Session de démonstration ouverte.";
    }
    const c = await db();
    if (action === "reset") { const url=new URL("./",location.href); url.searchParams.set("mode","reset"); unwrap(await c.auth.resetPasswordForEmail(email, { redirectTo:url.href })); return "Si le compte existe, un e-mail a été envoyé."; }
    if (action === "register") { const data = unwrap(await c.auth.signUp({ email, password, options:{ emailRedirectTo:new URL("./", location.href).href + "#seller" } })); return data.session ? "Compte créé." : "Vérifiez votre e-mail pour confirmer le compte."; }
    unwrap(await c.auth.signInWithPassword({ email, password })); return "Connexion réussie.";
  },
  async resetPassword(password) { if (demo) throw new Error("Indisponible en démonstration."); unwrap(await (await db()).auth.updateUser({ password })); },
  async logout() { if (demo) { const s = read(); s.session = null; write(s); } else unwrap(await (await db()).auth.signOut()); },
  async catalog() {
    if (demo) { const s = read(); return { shops:s.shops.filter(x=>x.is_active), products:s.products.filter(x=>x.is_available && s.shops.some(y=>y.id===x.shop_id && y.is_active)) }; }
    const c = await db();
    const shops = unwrap(await c.from("shops").select("*").eq("is_active",true).order("created_at",{ascending:false}));
    const products = unwrap(await c.from("products").select("*").eq("is_available",true).order("created_at",{ascending:false})).filter(p=>shops.some(s=>s.id===p.shop_id));
    return { shops, products };
  },
  async seller() {
    const user = await this.session(); if (!user) throw new Error("Connectez-vous.");
    if (demo) { const s=read(), shop=s.shops.find(x=>x.owner_id===user.id); return { shop, products:s.products.filter(x=>x.shop_id===shop?.id), orders:s.orders.filter(x=>x.shop_id===shop?.id) }; }
    const c=await db(), shop=unwrap(await c.from("shops").select("*").eq("owner_id",user.id).maybeSingle());
    if (!shop) return { shop:null, products:[], orders:[] };
    const products=unwrap(await c.from("products").select("*").eq("shop_id",shop.id));
    const orders=unwrap(await c.rpc("market_seller_orders",{p_shop_id:shop.id}));
    return { shop, products, orders };
  },
  async createShop(name, description, phone) {
    const user=await this.session(); if (!user || digits(phone).length < 8 || digits(phone).length > 15) throw new Error("Compte ou numéro invalide.");
    const shop={owner_id:user.id,name,description,whatsapp_number:digits(phone),slug:slugify(name)+"-"+uid().slice(0,8),plan:"starter"};
    if (demo) { const s=read(); s.shops.push({...shop,id:uid(),is_active:true}); write(s); }
    else unwrap(await (await db()).from("shops").insert(shop));
  },
  async addProduct(shopId, title, price, description, image, category) {
    const user=await this.session(); total(price,1); if (!user) throw new Error("Connexion requise.");
    const product={shop_id:shopId,owner_id:user.id,title,price_fcfa:price,description,image_url:image || null,is_available:true,category};
    if (demo) { const s=read(); s.products.push({...product,id:uid()}); write(s); }
    else unwrap(await (await db()).from("products").insert(product));
  },
  async deleteProduct(id) {
    const user=await this.session(); if (!user) throw new Error("Connexion requise.");
    if (demo) { const s=read(), shop=s.shops.find(x=>x.owner_id===user.id); s.products=s.products.filter(x=>!(x.id===id && x.shop_id===shop?.id)); write(s); }
    else unwrap(await (await db()).from("products").delete().eq("id",id).eq("owner_id",user.id));
  },
  async order(productId, quantity, name, phone) {
    if (!name.trim() || digits(phone).length < 8 || digits(phone).length > 15) throw new Error("Nom ou téléphone invalide.");
    if (demo) {
      const s=read(), p=s.products.find(x=>x.id===productId && x.is_available);
      if (!p || !s.shops.some(x=>x.id===p.shop_id && x.is_active)) throw new Error("Produit indisponible.");
      const amount=total(p.price_fcfa,quantity);
      s.orders.unshift({id:uid(),shop_id:p.shop_id,product_id:p.id,buyer_name:name,buyer_phone:phone,quantity,total_amount_fcfa:amount,status:"pending"});
      write(s); return {total_amount_fcfa:amount};
    }
    return unwrap(await (await db()).rpc("place_market_order",{p_product_id:productId,p_quantity:quantity,p_buyer_name:name,p_buyer_phone:phone}));
  },
  async updateOrder(id,status) {
    if (!["confirmed","cancelled"].includes(status)) throw new Error("Statut invalide.");
    if (demo) { const s=read(), shop=s.shops.find(x=>x.owner_id===s.session?.id), o=s.orders.find(x=>x.id===id && x.shop_id===shop?.id && x.status==="pending"); if (!o) throw new Error("Accès refusé."); o.status=status; write(s); }
    else unwrap(await (await db()).rpc("market_update_order",{p_order_id:id,p_status:status}));
  },
  async admin() {
    const user=await this.session(); if (user?.role!=="admin") throw new Error("Accès refusé.");
    if (demo) return read().shops;
    return unwrap(await (await db()).from("shops").select("*").order("created_at",{ascending:false}));
  },
  async monthlyReport() {
    const user=await this.session();
    if (user?.role!=="admin") throw new Error("Accès refusé.");
    if (demo) {
      const orders=read().orders.filter(o=>o.status==="confirmed");
      const sales=orders.reduce((n,o)=>n+o.total_amount_fcfa,0);
      return { month_utc:new Date().toISOString().slice(0,7), confirmed_orders:orders.length, sales_fcfa:sales, commission_fcfa:Math.round(sales*.08) };
    }
    return unwrap(await (await db()).rpc("devsahim_monthly_report"));
  },
  async updateShop(id, changes) {
    const user=await this.session(); if (user?.role!=="admin") throw new Error("Accès refusé.");
    if (demo) { const s=read(); const shop=s.shops.find(x=>x.id===id); if (!shop) throw new Error("Boutique introuvable."); Object.assign(shop,changes); write(s); }
    else unwrap(await (await db()).from("shops").update(changes).eq("id",id));
  }
};
