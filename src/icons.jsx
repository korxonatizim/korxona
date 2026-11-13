const I = {
  gps: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2.2-3.3A8 8 0 1 1 21 12z"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z"/>',
  upload: '<path d="M12 16V5M7 10l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  assign: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 11l2 2 4-4"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  bike: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 8h4l5.5 9M9 8 7.5 6H6M13 8l-3 9h-4.5"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4"/><path d="M3 16h18v3H3zM4 12h16"/><circle cx="7.5" cy="16" r=".6"/><circle cx="16.5" cy="16" r=".6"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 11h10.6l2-8H6.5"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 18v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.5 7.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="m16 8 4 4-4 4M20 12H9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  minus: '<path d="M5 12h14"/>',
  moto: '<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17h5l3-6h3.5l1.5 6M13.5 11 12 8h-2M15 8h3"/>',
  pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 14h6M9 17h4"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2 .6 3.5 2.4 3.5 5.8"/>',
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="4" y="7" width="16" height="12" rx="2.5"/><path d="M16 13h2"/>',
  warn: '<path d="M12 4 2.5 20h19L12 4z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  wh: '<path d="M3 10 12 4l9 6v10H3V10z"/><path d="M8 20v-6h8v6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const G = {
  olma: '<path d="M32 22c-4-3-14-3-17 6-3 10 3 24 11 24 3 0 4-1 6-1s3 1 6 1c8 0 14-14 11-24-3-9-13-9-17-6z" fill="#EF4444"/><path d="M33 20c0-6 3-10 9-11 0 6-3 10-9 11z" fill="#16A34A"/><path d="M22 30c1-3 3-4 5-4" stroke="#FCA5A5" stroke-width="3" stroke-linecap="round" fill="none"/>',
  sut: '<path d="M22 14h20l4 8v30a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V22l4-8z" fill="#fff" stroke="#93C5FD" stroke-width="2"/><rect x="19" y="30" width="26" height="14" fill="#2563EB"/><path d="M22 14l-4 8h28l-4-8z" fill="#BFDBFE"/>',
  non: '<path d="M12 30c0-8 8-14 20-14s20 6 20 14c0 3-2 4-4 5v13a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V35c-2-1-4-2-4-5z" fill="#F59E0B"/><path d="M24 26l4 8M33 25l4 9M42 26l3 7" stroke="#FDE68A" stroke-width="3" stroke-linecap="round"/>',
  tuxum: '<ellipse cx="24" cy="38" rx="11" ry="14" fill="#FDE68A"/><ellipse cx="42" cy="38" rx="11" ry="14" fill="#FEF3C7" stroke="#FCD34D" stroke-width="2"/><ellipse cx="20" cy="33" rx="3" ry="5" fill="#FFFBEB"/>',
  guruch: '<path d="M20 14h24l4 8-3 30a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3l-3-30 4-8z" fill="#CBD5E1"/><rect x="22" y="30" width="20" height="12" rx="3" fill="#fff"/><path d="M26 36h12" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>',
  banan: '<path d="M12 22c2 20 16 32 40 26 2-1 2-3 0-3-18 2-28-6-30-22l-8-3z" fill="#FACC15"/><path d="M12 22l-2-6 5-1 2 7z" fill="#A16207"/>',
  pomidor: '<circle cx="32" cy="36" r="18" fill="#EF4444"/><path d="M32 19l-7 5 7-2 7 2-7-5z" fill="#16A34A" stroke="#16A34A" stroke-width="2" stroke-linejoin="round"/><path d="M22 32c1-4 4-6 7-6" stroke="#FCA5A5" stroke-width="3" stroke-linecap="round" fill="none"/>',
  yog: '<path d="M27 10h10v8l6 8v26a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3V26l6-8v-8z" fill="#FACC15"/><rect x="21" y="32" width="22" height="12" fill="#fff"/><rect x="27" y="7" width="10" height="5" rx="1" fill="#A16207"/><path d="M26 38h12" stroke="#CA8A04" stroke-width="2" stroke-linecap="round"/>',
};
const defs = Object.entries(I).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')
  + Object.entries(G).map(([k, v]) => `<symbol id="g-${k}" viewBox="0 0 64 64">${v}</symbol>`).join('');

export function Sprite() {
  return <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<defs>${defs}</defs>` }} />;
}
export function Icon({ n, sm, lg, style }) {
  return <svg className={'ic' + (sm ? ' ic-sm' : '') + (lg ? ' ic-lg' : '')} aria-hidden="true" style={style}><use href={'#i-' + n} /></svg>;
}
export function Glyph({ g }) {
  if (g && g.startsWith('data:')) return <img src={g} alt="" />;
  if (g === 'box') return <svg className="ic" aria-hidden="true"><use href="#i-box" /></svg>;
  return <svg aria-hidden="true"><use href={'#g-' + g} /></svg>;
}
export const vehicleIcon = (v) => (v === 'Velosiped' ? 'bike' : v === 'Yengil mashina' ? 'car' : v === 'Yuk mashina' ? 'truck' : 'moto');
