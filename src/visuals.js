const paths = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  shop: '<path d="M3 9 5 3h14l2 6M4 11v10h16V11M9 21v-8h6v8"/><path d="M3 9c0 4 5 4 5 0 0 4 4 4 4 0 0 4 4 4 4 0 0 4 5 4 5 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-7 16-7 16 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5m-9 5v9"/>',
  shield: '<path d="M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  laptop: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="m4 16-2 4h20l-2-4"/>',
  head: '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
  bag: '<path d="M4 8h16l1 13H3zM8 9V6a4 4 0 0 1 8 0v3"/>',
  watch: '<circle cx="12" cy="12" r="6"/><path d="m8 6 1-5h6l1 5m-8 12 1 5h6l1-5M12 8v4l3 2"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  chart: '<path d="M3 20h18M6 16v-5m6 5V5m6 11V8"/>'
};
export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.box}</svg>`;
}
export function productArt(kind = "box") {
  const shapes = {
    head: '<path d="M53 101V78a47 47 0 0 1 94 0v23" fill="none" stroke="#27396b" stroke-width="14"/><path d="M56 80a44 44 0 0 1 88 0" fill="none" stroke="#7997ed" stroke-width="5"/><rect x="45" y="92" width="27" height="44" rx="12" fill="#344c96"/><rect x="128" y="92" width="27" height="44" rx="12" fill="#344c96"/><path d="M54 102v22m88-22v22" stroke="#8ea8ff" stroke-width="5" stroke-linecap="round"/>',
    phone: '<g transform="rotate(-12 100 90)"><rect x="67" y="22" width="67" height="132" rx="13" fill="#26365b"/><rect x="72" y="28" width="57" height="120" rx="9" fill="url(#shine)"/><rect x="88" y="32" width="26" height="6" rx="3" fill="#223355"/><path d="M74 119 128 61v34l-48 51h-5z" fill="#a7d4ff" opacity=".45"/></g>',
    laptop: '<path d="M38 43q0-5 6-5h112q6 0 6 5v75H38z" fill="#34466f"/><path d="M45 45h110v65H45z" fill="url(#shine)"/><path d="m45 101 110-52v18l-83 43H45z" fill="#b6e2ff" opacity=".5"/><path d="m38 118-17 15q0 6 10 6h138q10 0 10-6l-17-15z" fill="#7186b5"/><path d="M82 119h36l5 7H77z" fill="#b3c4e6"/>',
    bag: '<path d="M51 63q0-31 49-31t49 31" fill="none" stroke="#804f42" stroke-width="10"/><path d="M42 69q2-12 17-12h82q15 0 17 12l9 63q1 14-15 14H48q-15 0-14-14z" fill="#bc795b"/><path d="M42 78q58 21 116 0l-4 30q-54 19-110 0z" fill="#d99b73"/><rect x="91" y="91" width="18" height="17" rx="4" fill="#f6c37d"/>',
    watch: '<path d="M80 8h40l-5 46H85zm5 112h30l5 49H80z" fill="#626a83"/><circle cx="100" cy="88" r="42" fill="#344263"/><circle cx="100" cy="88" r="35" fill="url(#shine)"/><path d="M100 64v24l15 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="88" r="4" fill="#fff"/>'
  };
  return `<svg class="product-art" viewBox="0 0 200 170" role="img" aria-label="Illustration du produit"><defs><linearGradient id="shine" x2="1" y2="1"><stop stop-color="#91b7ff"/><stop offset=".5" stop-color="#5477d8"/><stop offset="1" stop-color="#28377e"/></linearGradient></defs><ellipse cx="100" cy="150" rx="66" ry="9" fill="#29386b" opacity=".14"/>${shapes[kind] || shapes.bag}</svg>`;
}
