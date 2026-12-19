(() => {
  'use strict';
  const cfg = window.SHOP_CONFIG;
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
  const cart = new Map();
  const art = {
    rice: `<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="66" fill="#fbf5df" stroke="#d0bb88" stroke-width="3"/><circle cx="75" cy="75" r="52" fill="#e8b94e"/><g fill="#fff0ac"><ellipse cx="50" cy="55" rx="9" ry="3" transform="rotate(30 50 55)"/><ellipse cx="76" cy="43" rx="9" ry="3" transform="rotate(-20 76 43)"/><ellipse cx="98" cy="62" rx="9" ry="3" transform="rotate(40 98 62)"/><ellipse cx="42" cy="83" rx="8" ry="3"/><ellipse cx="83" cy="104" rx="9" ry="3" transform="rotate(-20 83 104)"/><ellipse cx="105" cy="91" rx="8" ry="3"/></g><path d="M50 72 Q60 55 81 63 L100 78 Q106 90 90 98 L66 95 Q46 87 50 72" fill="#984721" stroke="#723416" stroke-width="3"/><path d="M61 72l24 17m-15-22 24 17" stroke="#d9893d" stroke-width="4"/><g fill="#438345"><circle cx="43" cy="64" r="5"/><circle cx="105" cy="77" r="5"/><circle cx="57" cy="105" r="4"/></g></svg>`,
    chicken: `<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="66" fill="#fcf4dc" stroke="#d6bd90" stroke-width="3"/><circle cx="75" cy="75" r="52" fill="#e7d8ad"/><g fill="#59934f"><circle cx="43" cy="64" r="11"/><circle cx="48" cy="88" r="12"/><circle cx="102" cy="92" r="12"/></g><g fill="#d7683b"><circle cx="43" cy="78" r="7"/><circle cx="98" cy="103" r="7"/></g><path d="M53 69 Q57 47 80 46 Q101 47 104 68 Q105 90 84 98 L66 91 Q48 87 53 69" fill="#a64b24" stroke="#77361e" stroke-width="3"/><path d="M61 62l34 15m-37-3 30 14m-14-36 27 13" stroke="#e59340" stroke-width="4" stroke-linecap="round"/></svg>`,
    drink: `<svg viewBox="0 0 150 150" aria-hidden="true"><ellipse cx="75" cy="130" rx="41" ry="7" fill="#b89baf" opacity=".4"/><path d="M42 37h66l-9 86q-24 12-48 0z" fill="#f6e3eb" stroke="#a9829c" stroke-width="3"/><path d="M46 55h58l-8 65q-21 10-42 0z" fill="#a31d50"/><path d="M55 65l5 46" stroke="#e6789e" stroke-width="5" stroke-linecap="round"/><path d="M84 58l8-39 15-8" fill="none" stroke="#5b765d" stroke-width="5" stroke-linecap="round"/><g fill="#ef9cbb" opacity=".8"><rect x="59" y="49" width="15" height="15" rx="3" transform="rotate(20 66 56)"/><rect x="79" y="53" width="14" height="14" rx="3" transform="rotate(-18 86 60)"/></g></svg>`
  };
  const colors = {rice:'#f5e6bf', chicken:'#f0d7b7', drink:'#ecd5e2'};
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  $('brand').textContent = $('title').textContent = cfg.name;
  $('tag').textContent = cfg.tagline;
  $('desc').textContent = cfg.description;
  $('label').textContent = cfg.demo ? 'Catalogue · Démonstration' : 'Catalogue';
  function update() {
    let count = 0, total = 0;
    $('lines').replaceChildren();
    for (const p of cfg.products) {
      const qty = cart.get(p.id) || 0;
      if (!qty) continue;
      count += qty; total += qty * p.price;
      const row = make('div','line');
      row.append(make('span','',p.name + ' · ' + qty));
      const minus = make('button','','−');
      minus.setAttribute('aria-label','Retirer un article ' + p.name);
      minus.onclick = () => { cart.set(p.id,qty-1); update(); };
      row.append(minus); $('lines').append(row);
    }
    if (!count) $('lines').append(make('p','empty','Votre panier est vide.'));
    $('cartButton').textContent = 'Panier · ' + count;
    $('total').textContent = money(total);
    $('order').disabled = !count;
    $('copy').disabled = !count;
    $('feedback').textContent = '';
  }
  for (const p of cfg.products) {
    const card = make('article','card');
    const image = make('div','art');
    image.style.background = colors[p.art] || '#e2eadc';
    image.innerHTML = art[p.art] || art.rice;
    const info = make('div','info');
    info.append(make('h3','',p.name),make('p','',p.detail));
    const price = make('div','price');
    const add = make('button','add','Ajouter');
    add.onclick = () => { cart.set(p.id,(cart.get(p.id)||0)+1); update(); };
    price.append(make('span','',money(p.price)),add);
    info.append(price); card.append(image,info); $('products').append(card);
  }
  const number = String(cfg.whatsappNumber || '').replace(/[^0-9]/g,'');
  const validNumber = /^[1-9][0-9]{7,14}$/.test(number);
  $('notice').textContent = validNumber ? 'WhatsApp s’ouvrira avec votre demande. Vérifiez-la avant de l’envoyer.' : 'Mode démonstration. Aucun numéro WhatsApp n’est configuré.';
  $('order').textContent = validNumber ? 'Contacter sur WhatsApp' : 'Préparer la demande';
  const summary = () => {
    const lines = ['Bonjour, je souhaite commander chez ' + cfg.name + ' :'];
    let total = 0;
    for (const p of cfg.products) {
      const n = cart.get(p.id)||0;
      if (n) { lines.push(n + ' × ' + p.name + ' — ' + money(n*p.price)); total += n*p.price; }
    }
    lines.push('Total indicatif : ' + money(total));
    return lines.join('\n');
  };
  $('order').onclick = () => {
    if (validNumber) window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(summary()),'_blank','noopener,noreferrer');
    else $('feedback').textContent = summary();
  };
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(summary()); $('feedback').textContent = 'Récapitulatif copié.'; }
    catch { $('feedback').textContent = summary(); }
  };
  $('cartButton').onclick = () => { $('overlay').hidden = false; $('close').focus(); };
  const close = () => { $('overlay').hidden = true; $('cartButton').focus(); };
  $('close').onclick = close;
  $('overlay').onclick = e => { if (e.target === $('overlay')) close(); };
  document.addEventListener('keydown',e => { if (e.key === 'Escape' && !$('overlay').hidden) close(); });
  let url = cfg.siteUrl || (location.protocol === 'https:' ? location.href.split(/[?#]/)[0] : '');
  try {
    if (url && new URL(url).protocol === 'https:') {
      const qr = qrcode(0,'M'); qr.addData(url); qr.make();
      $('qr').innerHTML = qr.createSvgTag({cellSize:3,margin:12,scalable:true});
      $('qr').querySelector('svg').setAttribute('aria-label','QR code du catalogue');
      $('qrText').textContent = 'Scannez pour ouvrir le catalogue.';
    }
  } catch { $('qrText').textContent = 'Adresse du catalogue invalide.'; }
  update();
})();
