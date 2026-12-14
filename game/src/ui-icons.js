// Inline SVG illustrations for Boatyard Tackle Shop gear and Species Field Guide silhouettes.

export function renderGearSvg(category, item) {
  if (category === 'rod') {
    return `<svg class="gear-svg" viewBox="0 0 64 28" aria-hidden="true">
      <path d="M6 23 Q30 17 58 5" fill="none" stroke="${item.color}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="15" cy="21" r="4" fill="#f2c14e" stroke="#6d4714" stroke-width="1.2"/>
      <path d="M58 5 L58 24" fill="none" stroke="#bceeff" stroke-width="1" stroke-dasharray="2 2"/>
    </svg>`;
  }
  if (category === 'line') {
    const stroke = item.id === 'mono' ? '#fff7dc' : item.id === 'fluoro' ? '#70e2ff' : '#ffd86b';
    return `<svg class="gear-svg" viewBox="0 0 64 28" aria-hidden="true">
      <rect x="14" y="5" width="22" height="18" rx="4" fill="#1b3554" stroke="#9ec8f0" stroke-width="1.4"/>
      <line x1="17" y1="9" x2="33" y2="9" stroke="${stroke}" stroke-width="2"/>
      <line x1="17" y1="14" x2="33" y2="14" stroke="${stroke}" stroke-width="2"/>
      <line x1="17" y1="19" x2="33" y2="19" stroke="${stroke}" stroke-width="2"/>
      <path d="M36 14 Q48 14 56 22" fill="none" stroke="${stroke}" stroke-width="1.6"/>
    </svg>`;
  }
  if (item.id === 'feather') {
    return `<svg class="gear-svg" viewBox="0 0 64 28" aria-hidden="true">
      <path d="M12 14 Q26 5 40 14 Q26 23 12 14 Z" fill="#ff7a45"/>
      <path d="M14 14 L26 11 L24 17 Z" fill="#ffd966"/>
      <path d="M40 14 Q48 14 48 20 Q48 24 43 22" fill="none" stroke="#dbeafe" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  if (item.id === 'sinker') {
    return `<svg class="gear-svg" viewBox="0 0 64 28" aria-hidden="true">
      <circle cx="32" cy="6" r="2.5" fill="none" stroke="#ffe082" stroke-width="1.5"/>
      <path d="M32 8 L40 21 Q32 25 24 21 Z" fill="#f2b830" stroke="#9e6d12" stroke-width="1.2"/>
      <path d="M29 14 L35 14" stroke="#fff3c4" stroke-width="1.5"/>
    </svg>`;
  }
  return `<svg class="gear-svg" viewBox="0 0 64 28" aria-hidden="true">
    <ellipse cx="30" cy="14" rx="14" ry="6.5" transform="rotate(-12 30 14)" fill="#73ecff" stroke="#ffffff" stroke-width="1.2"/>
    <ellipse cx="27" cy="13" rx="6" ry="2.2" transform="rotate(-12 27 13)" fill="#d6fbff"/>
    <path d="M43 11 Q51 11 51 17 Q51 22 46 20" fill="none" stroke="#e2f4ff" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;
}

export function renderSpeciesSvg(species) {
  const p = species.palette;
  if (species.shape === 'eagleray' || species.shape === 'manta') {
    return `<svg class="species-svg" viewBox="0 0 46 26" aria-hidden="true">
      <path d="M4 13 L16 13" stroke="${p.fin}" stroke-width="1.6"/>
      <path d="M38 13 Q24 2 14 10 L14 16 Q24 24 38 13 Z" fill="${p.body}"/>
      ${species.shape === 'eagleray' ? `<circle cx="24" cy="9" r="1.3" fill="${p.accent}"/><circle cx="23" cy="17" r="1.3" fill="${p.accent}"/>` : ''}
    </svg>`;
  }
  if (species.shape === 'swordfish') {
    return `<svg class="species-svg" viewBox="0 0 46 26" aria-hidden="true">
      <path d="M12 13 L4 7 L8 13 L4 19 Z" fill="${p.fin}"/>
      <path d="M24 10 Q21 2 16 4 Q19 9 17 11 Z" fill="${p.fin}"/>
      <path d="M45 12.5 L29 10 Q20 7 11 12 L11 14 Q20 19 29 15 Z" fill="${p.body}"/>
      <circle cx="27" cy="12" r="1.2" fill="#ffffff"/>
    </svg>`;
  }
  if (species.shape === 'mahimahi') {
    return `<svg class="species-svg" viewBox="0 0 46 26" aria-hidden="true">
      <path d="M14 13 L4 6 L9 13 L4 20 Z" fill="${p.accent}"/>
      <path d="M37 7 Q25 1 15 9 L36 10 Z" fill="${p.fin}"/>
      <path d="M39 7 Q42 13 38 18 Q25 21 12 14 L12 11 Q26 6 39 7 Z" fill="${p.body}"/>
      <circle cx="35" cy="11.5" r="1.3" fill="#ffffff"/>
    </svg>`;
  }
  if (species.shape === 'lionfish') {
    return `<svg class="species-svg" viewBox="0 0 46 26" aria-hidden="true">
      <path d="M18 9 L12 2 M23 8 L22 1 M28 9 L32 3 M20 17 L15 24 M26 17 L27 24" stroke="${p.fin}" stroke-width="1.5"/>
      <path d="M14 13 L6 7 L6 19 Z" fill="${p.fin}"/>
      <ellipse cx="25" cy="13" rx="11" ry="5.5" fill="${p.body}"/>
      <path d="M20 8 L19 18 M25 8 L24 18 M30 8 L29 18" stroke="${p.belly}" stroke-width="1.6"/>
    </svg>`;
  }
  return `<svg class="species-svg" viewBox="0 0 46 26" aria-hidden="true">
    <path d="M14 13 L5 6 L8 13 L5 20 Z" fill="${p.fin}"/>
    <path d="M19 8 L25 3 L29 8 Z" fill="${p.fin}"/>
    <ellipse cx="26" cy="13" rx="12" ry="6.5" fill="${p.body}"/>
    <circle cx="33" cy="11.5" r="1.3" fill="#ffffff"/>
  </svg>`;
}
