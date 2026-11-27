/* حياة — رسوم SVG متحركة (شغل يدوي بالكامل، مجاني، بلا أي أصول خارجية) */
'use strict';

/* ---------- بورتريه شخصية (flat SVG) ---------- */
function portraitSVG(p) {
  // p: {skin, hair, hairStyle: short|curly|hijab|hat|cap|turban, beard, shirt, bg, moustache}
  const S = 96;
  let hair = '';
  if (p.hairStyle === 'short') hair = `<path d="M28 40 Q28 20 48 20 Q68 20 68 40 L66 34 Q60 26 48 26 Q36 26 30 34 Z" fill="${p.hair}"/>`;
  else if (p.hairStyle === 'curly') hair = `<g fill="${p.hair}"><circle cx="34" cy="28" r="8"/><circle cx="48" cy="23" r="9"/><circle cx="62" cy="28" r="8"/><circle cx="28" cy="36" r="6"/><circle cx="68" cy="36" r="6"/></g>`;
  else if (p.hairStyle === 'hijab') hair = `<path d="M26 44 Q24 16 48 16 Q72 16 70 44 L70 58 Q70 66 62 68 L34 68 Q26 66 26 58 Z" fill="${p.hair}"/><ellipse cx="48" cy="44" rx="16" ry="18" fill="${p.skin}"/>`;
  else if (p.hairStyle === 'hat') hair = `<path d="M24 34 Q48 14 72 34 L72 38 L24 38 Z" fill="${p.hair}"/><ellipse cx="48" cy="37" rx="26" ry="5" fill="${p.hair}"/>`;
  else if (p.hairStyle === 'cap') hair = `<path d="M28 32 Q28 18 48 18 Q68 18 68 32 L68 34 L28 34 Z" fill="${p.hair}"/><rect x="40" y="18" width="16" height="4" fill="${p.hair2 || p.hair}"/><rect x="28" y="32" width="40" height="5" fill="${p.hair2 || p.hair}"/>`;
  else if (p.hairStyle === 'turban') hair = `<path d="M26 36 Q26 14 48 14 Q70 14 70 36 Q60 28 48 28 Q36 28 26 36 Z" fill="${p.hair}"/><circle cx="48" cy="18" r="4" fill="${p.hair2 || '#f5c542'}"/>`;
  const beard = p.beard ? `<path d="M34 50 Q34 68 48 70 Q62 68 62 50 Q56 60 48 60 Q40 60 34 50 Z" fill="${p.beard}"/>` : '';
  const moustache = p.moustache ? `<path d="M40 52 Q44 49 48 52 Q52 49 56 52 Q52 55 48 54 Q44 55 40 52 Z" fill="${p.moustache}"/>` : '';
  const face = p.hairStyle === 'hijab'
    ? '' // الوجه مرسوم فوق
    : `<ellipse cx="48" cy="44" rx="17" ry="19" fill="${p.skin}"/>`;
  return `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" class="portrait">
    <circle cx="48" cy="48" r="46" fill="${p.bg}"/>
    <path d="M22 92 Q22 68 48 68 Q74 68 74 92 Z" fill="${p.shirt}"/>
    <rect x="43" y="58" width="10" height="12" rx="4" fill="${p.skin}"/>
    ${face}
    ${hair}
    <circle cx="41" cy="42" r="2.4" fill="#241a12"/>
    <circle cx="55" cy="42" r="2.4" fill="#241a12"/>
    <path d="M42 52 Q48 57 54 52" stroke="#241a12" stroke-width="2" fill="none" stroke-linecap="round" class="mouth"/>
    ${moustache}${beard}
  </svg>`;
}

/* ---------- تعريف الشخصيات ---------- */
const PORTRAITS = {
  salem:   { skin: '#b07a4f', hair: '#e8e3d8', hairStyle: 'turban', hair2: '#f5c542', beard: '#e8e3d8', shirt: '#7a6238', bg: '#2e6f6a' },
  emma:    { skin: '#f0c8a0', hair: '#f2d16b', hairStyle: 'hat', shirt: '#c25b78', bg: '#4a6fa5' },
  mark:    { skin: '#d9a066', hair: '#5a3a1a', hairStyle: 'short', beard: '#5a3a1a', shirt: '#3d7a4f', bg: '#8a6d3b' },
  karima:  { skin: '#e8b08a', hair: '#6b4fa0', hairStyle: 'hijab', shirt: '#4b3573', bg: '#7d5ba6' },
  officer: { skin: '#c98d5e', hair: '#1f3a5f', hairStyle: 'cap', hair2: '#f5c542', moustache: '#2b2115', shirt: '#24466e', bg: '#3a5a80' },
  karim:   { skin: '#c98d5e', hair: '#241a12', hairStyle: 'short', shirt: '#c0392b', bg: '#b3543f' },
  laila:   { skin: '#e8b08a', hair: '#2f8f83', hairStyle: 'hijab', shirt: '#7c5cbf', bg: '#3f8f85' },
  omar:    { skin: '#8a5a3b', hair: '#111', hairStyle: 'curly', shirt: '#2e8b57', bg: '#5c7a3f' },
};
function face(id) { return portraitSVG(PORTRAITS[id] || PORTRAITS.karim); }

/* ---------- خلفيات المشاهد المتحركة ---------- */
function bgPyramids() {
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" class="stage-svg">
  <defs>
    <linearGradient id="skyp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7ec8e3"/><stop offset=".6" stop-color="#f7d08a"/><stop offset="1" stop-color="#f0a860"/>
    </linearGradient>
  </defs>
  <rect width="400" height="220" fill="url(#skyp)"/>
  <g class="sun"><circle cx="330" cy="45" r="22" fill="#fff3c4"/><circle cx="330" cy="45" r="30" fill="#ffec9e" opacity=".35" class="glow"/></g>
  <g class="cloud c1"><ellipse cx="70" cy="40" rx="26" ry="9" fill="#fff" opacity=".9"/><ellipse cx="90" cy="35" rx="18" ry="8" fill="#fff" opacity=".9"/></g>
  <g class="cloud c2"><ellipse cx="210" cy="60" rx="22" ry="8" fill="#fff" opacity=".8"/></g>
  <polygon points="60,170 140,60 220,170" fill="#d9a860"/>
  <polygon points="140,60 220,170 140,170" fill="#b9853f"/>
  <polygon points="190,170 260,85 330,170" fill="#e0b06a"/>
  <polygon points="260,85 330,170 260,170" fill="#c08f4a"/>
  <polygon points="-20,170 40,105 100,170" fill="#cfa058"/>
  <rect y="168" width="400" height="52" fill="#e8c184"/>
  <path d="M0 172 Q100 166 200 172 T400 172 L400 178 Q300 174 200 178 T0 178 Z" fill="#dbb271"/>
  <g class="camel"><g fill="#6b4a2a">
    <ellipse cx="70" cy="192" rx="16" ry="8"/>
    <path d="M58 190 Q56 176 64 178 Q62 184 66 188 Z"/>
    <path d="M82 188 Q92 176 88 172 Q84 178 80 184 Z"/>
    <rect x="56" y="196" width="3" height="10"/><rect x="66" y="198" width="3" height="10"/><rect x="76" y="198" width="3" height="10"/><rect x="84" y="196" width="3" height="10"/>
  </g></g>
  </svg>`;
}

function bgKhan() {
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" class="stage-svg">
  <defs><linearGradient id="skyk" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1a2340"/><stop offset="1" stop-color="#4a3a6a"/></linearGradient></defs>
  <rect width="400" height="220" fill="url(#skyk)"/>
  <circle cx="345" cy="38" r="18" fill="#f4ead0"/><circle cx="338" cy="33" r="15" fill="#22305a" opacity=".85"/>
  <g fill="#fff"><circle class="star s1" cx="40" cy="30" r="1.6"/><circle class="star s2" cx="120" cy="18" r="1.3"/><circle class="star s3" cx="200" cy="36" r="1.6"/><circle class="star s1" cx="280" cy="20" r="1.2"/><circle class="star s2" cx="90" cy="55" r="1.2"/></g>
  <rect x="0" y="120" width="400" height="100" fill="#2c2340"/>
  <g fill="#3a2f52">
    <rect x="10" y="95" width="60" height="125"/><rect x="80" y="110" width="55" height="110"/>
    <rect x="145" y="90" width="70" height="130"/><rect x="225" y="105" width="55" height="115"/>
    <rect x="290" y="92" width="60" height="128"/><rect x="355" y="108" width="45" height="112"/>
  </g>
  <g fill="#ffd97a" class="glow">
    <rect x="25" y="115" width="10" height="14"/><rect x="95" y="128" width="10" height="14"/>
    <rect x="160" y="110" width="10" height="14"/><rect x="240" y="122" width="10" height="14"/>
    <rect x="305" y="112" width="10" height="14"/><rect x="368" y="125" width="10" height="14"/>
  </g>
  <path d="M0 92 Q200 62 400 92" stroke="#111" stroke-width="2" fill="none"/>
  <g class="lantern l1"><line x1="80" y1="80" x2="80" y2="96" stroke="#111" stroke-width="1.5"/>
    <g transform="translate(80,104)"><ellipse rx="9" ry="12" fill="#e05a4e"/><ellipse rx="9" ry="12" fill="#ffb84d" opacity=".45" class="glow"/><rect x="-4" y="-16" width="8" height="4" fill="#8a2f28"/></g></g>
  <g class="lantern l2"><line x1="200" y1="70" x2="200" y2="88" stroke="#111" stroke-width="1.5"/>
    <g transform="translate(200,96)"><ellipse rx="10" ry="13" fill="#3fa66a"/><ellipse rx="10" ry="13" fill="#ffe08a" opacity=".45" class="glow"/><rect x="-4" y="-17" width="8" height="4" fill="#1f6b42"/></g></g>
  <g class="lantern l3"><line x1="320" y1="80" x2="320" y2="97" stroke="#111" stroke-width="1.5"/>
    <g transform="translate(320,105)"><ellipse rx="9" ry="12" fill="#4a7ac2"/><ellipse rx="9" ry="12" fill="#ffd97a" opacity=".45" class="glow"/><rect x="-4" y="-16" width="8" height="4" fill="#2a4a7a"/></g></g>
  <rect y="200" width="400" height="20" fill="#241c33"/>
  </svg>`;
}

function bgAirport() {
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" class="stage-svg">
  <defs><linearGradient id="skya" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a8d8f0"/><stop offset="1" stop-color="#e8f4fb"/></linearGradient></defs>
  <rect width="400" height="220" fill="url(#skya)"/>
  <g class="cloud c1"><ellipse cx="80" cy="35" rx="24" ry="8" fill="#fff"/><ellipse cx="100" cy="30" rx="16" ry="7" fill="#fff"/></g>
  <g class="cloud c2"><ellipse cx="300" cy="55" rx="20" ry="7" fill="#fff" opacity=".9"/></g>
  <g class="plane"><g fill="#dce6ef">
    <path d="M-30 0 L10 0 L24 -6 L30 -6 L20 0 L30 6 L24 6 L10 0 Z" transform="translate(0,40) scale(1.4)"/>
    <path d="M-8 40 L6 40 L-2 30 L2 30 L12 40 Z"/>
    <path d="M-8 40 L6 40 L-2 50 L2 50 L12 40 Z"/>
  </g></g>
  <g>
    <rect x="30" y="130" width="250" height="60" fill="#c8d4e0"/>
    <rect x="30" y="122" width="250" height="10" fill="#9fb2c8"/>
    <g fill="#5f7a99" class="glow2"><rect x="45" y="145" width="18" height="20"/><rect x="75" y="145" width="18" height="20"/><rect x="105" y="145" width="18" height="20"/><rect x="135" y="145" width="18" height="20"/><rect x="165" y="145" width="18" height="20"/><rect x="195" y="145" width="18" height="20"/><rect x="225" y="145" width="18" height="20"/></g>
    <rect x="300" y="90" width="26" height="100" fill="#8fa6bc"/>
    <rect x="292" y="78" width="42" height="18" rx="4" fill="#6b8aa8"/>
    <rect x="306" y="60" width="14" height="20" fill="#8fa6bc"/>
  </g>
  <rect y="190" width="400" height="30" fill="#5a6a7a"/>
  <line x1="0" y1="205" x2="400" y2="205" stroke="#f5c542" stroke-width="3" stroke-dasharray="18 14" class="runway"/>
  </svg>`;
}

const SCENE_BGS = { pyramids: bgPyramids, khan: bgKhan, airport: bgAirport };
