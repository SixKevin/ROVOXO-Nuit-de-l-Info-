// Moteur « caméléon » : fonctions pures, sans React, faciles à tester.
// Tout ce qui décide de CE QUI s'affiche selon le produit et le profil vit ici.

export const PROFILES = ['debutant', 'expert'];

/** Mise en page selon le produit : thème visuel + ordre des modules selon le profil. */
export function layoutFor(product, profile) {
  const sections = product.sections?.[profile] || product.sections?.debutant || [];
  return {
    theme: product.theme || 'essentiel',          // essentiel | technique | futur
    dense: product.kind === 'technique',
    sections: sections.filter((s) => hasData(product, s))
  };
}

function hasData(p, section) {
  switch (section) {
    case 'packs': return Boolean(p.packs?.length);
    case 'geometry': return Boolean(p.geometry?.rows?.length);
    case 'workshop': return Boolean(p.workshop);
    case 'durability': return Boolean(p.durability?.length);
    case 'scenarios': return Boolean(p.scenarios?.length);
    default: return true;
  }
}

/** Modules « secondaires » masqués en lecture épurée (anti-surcharge cognitive). */
export const CALM_HIDDEN = new Set(['geometry', 'durability', 'accessories', 'workshop']);

/** Caractéristiques visibles : le débutant voit l'essentiel en langage clair, l'expert voit tout. */
export function visibleSpecs(product, profile) {
  const expert = profile === 'expert';
  const list = (product.specs || []).filter((s) => expert || s.level === 'debutant');
  const groups = new Map();
  for (const s of list) {
    if (!groups.has(s.group)) groups.set(s.group, []);
    groups.get(s.group).push(s);
  }
  return { groups: [...groups.entries()], shown: list.length, total: product.specs?.length || 0 };
}

export function visibleGeometry(product, profile) {
  const rows = product.geometry?.rows || [];
  return profile === 'expert' ? rows : rows.filter((r) => r.level === 'debutant');
}

// ------------------------------------------------------------ Guide des tailles
/**
 * @returns {{ size?: string, alt?: string, confidence: 'sure'|'between'|'out', why: string[], settings?: object }}
 */
export function adviseSize(product, input, profile, t) {
  const s = product.sizes;
  if (!s) return null;

  if (s.system === 'shoe') {
    const shoe = Number(input.shoe);
    if (!shoe) return null;
    const opt = s.options.find((o) => shoe >= o.min && shoe <= o.max);
    if (!opt) return { confidence: 'out', why: [t('size.out')] };
    const edge = shoe === opt.max && s.options.indexOf(opt) < s.options.length - 1;
    const next = s.options[s.options.indexOf(opt) + 1];
    return {
      size: opt.id,
      alt: edge ? next.id : undefined,
      confidence: edge ? 'between' : 'sure',
      why: [t('size.shoeWhy', { shoe, size: opt.id }), edge ? t('size.shoeEdge', { alt: next.id }) : null].filter(Boolean)
    };
  }

  const height = Number(input.height);
  if (!height) return null;
  const inseam = Number(input.inseam) || null;

  if (s.system === 'adaptive') {
    if (height < s.minHeight || height > s.maxHeight) return { confidence: 'out', why: [t('size.adaptiveOut', { min: s.minHeight, max: s.maxHeight })] };
    const leg = inseam || Math.round(height * 0.47);
    const saddle = Math.round(leg * s.saddleFactor * 10);          // en mm
    const stackOffset = Math.max(-15, Math.min(15, Math.round((height - 177) * 0.6)));
    return {
      size: t('size.unique'),
      confidence: 'sure',
      why: [t('size.adaptiveWhy'), !inseam ? t('size.inseamGuess', { leg }) : null].filter(Boolean),
      settings: { saddle, stackOffset }
    };
  }

  // Cadre classique : hauteur d'abord, entrejambe pour affiner
  const opts = s.options;
  let idx = opts.findIndex((o) => height >= o.minHeight && height < o.maxHeight);
  if (idx === -1) return { confidence: 'out', why: [t('size.out')] };
  const why = [t('size.heightWhy', { height, size: opts[idx].id })];
  if (inseam && s.inseamFactor && s.frameBySize) {
    const frame = inseam * s.inseamFactor;
    const byLeg = Object.entries(s.frameBySize).reduce((best, [id, cm]) => (Math.abs(cm - frame) < Math.abs(best[1] - frame) ? [id, cm] : best));
    const rawIdx = opts.findIndex((o) => o.id === byLeg[0]);
    // On ne s'écarte que d'une taille de celle donnée par la hauteur (morphologies atypiques).
    const legIdx = idx + Math.sign(rawIdx - idx);
    why.push(t('size.inseamWhy', { inseam, frame: Math.round(frame), size: opts[legIdx].id }));
    if (legIdx !== idx) {
      const [a, b] = [opts[Math.min(idx, legIdx)], opts[Math.max(idx, legIdx)]];
      return {
        size: profile === 'expert' ? a.id : b.id,
        alt: profile === 'expert' ? b.id : a.id,
        confidence: 'between',
        why: [...why, t(profile === 'expert' ? 'size.betweenExpert' : 'size.betweenBeginner', { small: a.id, big: b.id })]
      };
    }
  }
  const o = opts[idx];
  const nearEdge = o.maxHeight - height <= 1 && idx < opts.length - 1;
  if (nearEdge) {
    const next = opts[idx + 1];
    return { size: o.id, alt: next.id, confidence: 'between', why: [...why, t('size.edgeHeight', { alt: next.id })] };
  }
  return { size: o.id, confidence: 'sure', why };
}

// ------------------------------------------------------------ Accessoires
/** Classement contextuel : profil, pratique choisie, ce qui est déjà au panier. */
export function rankAccessories(product, { profile, scenario, cart = [] }) {
  return (product.accessories || [])
    .map((a) => {
      let score = a.priority || 1;
      if (a.for?.includes(profile)) score += 3;
      else score -= 2;
      if (scenario && /bikepacking|itin|tour|gr20/i.test(scenario) && /sac|sacoche|batterie|merinos/i.test(a.id)) score += 2;
      if (scenario && /velotaf|ville/i.test(scenario) && /eclairage|airbag|sacoches/i.test(a.id)) score += 2;
      if (cart.includes(a.id)) score -= 10;
      return { ...a, score, why: a.reason?.[profile] || a.reason?.debutant };
    })
    .filter((a) => a.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, profile === 'expert' ? 4 : 3);
}

// ------------------------------------------------------------ Avis
export function reviewStats(reviews) {
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: reviews.filter((r) => r.rating === n).length }));
  const pros = {};
  const cons = {};
  for (const r of reviews) for (const tag of r.tags || []) {
    const k = tag.replace(/^[+-]/, '');
    const b = tag.startsWith('-') ? cons : pros;
    b[k] = (b[k] || 0) + 1;
  }
  const sorted = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  return { dist, pros: sorted(pros), cons: sorted(cons) };
}

export function sortReviews(reviews, { sort, profile, tag }) {
  let list = tag ? reviews.filter((r) => r.tags?.some((x) => x.replace(/^[+-]/, '') === tag)) : [...reviews];
  const by = {
    useful: (a, b) => b.helpful - a.helpful,
    recent: (a, b) => b.date.localeCompare(a.date),
    low: (a, b) => a.rating - b.rating || b.helpful - a.helpful,
    // « Comme moi » : avis du même profil d'abord, puis les plus utiles
    like: (a, b) => (b.profile === profile) - (a.profile === profile) || b.helpful - a.helpful
  };
  return list.sort(by[sort] || by.useful);
}

// ------------------------------------------------------------ Lecture audio
export function readAloudText(product, profile, t) {
  const { groups } = visibleSpecs(product, profile);
  const specs = groups.flatMap(([, list]) => list).slice(0, profile === 'expert' ? 8 : 4)
    .map((s) => (profile === 'expert' ? `${s.label} : ${s.value}.` : (s.plain || `${s.label} : ${s.value}.`)));
  return [
    `${product.name}, ${product.brand}.`,
    t('read.price', { price: formatPrice(product.price) }),
    product.pitch?.[profile] || product.tagline,
    ...specs,
    t('read.rating', { avg: String(product.rating.avg).replace('.', ','), count: product.rating.count })
  ].join(' ');
}

export function formatPrice(n, lang = 'fr') {
  return new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

/** Créneaux d'atelier simulés à partir de la date du jour (démo). */
export function workshopSlots(store, now = new Date()) {
  const out = [];
  for (let d = store.delayDays; out.length < 3 && d < store.delayDays + 7; d++) {
    const day = new Date(now);
    day.setDate(now.getDate() + d);
    if (day.getDay() === 0) continue; // fermé le dimanche
    out.push({ date: day, hour: ['09:30', '14:00', '17:30'][(day.getDate() + out.length) % 3] });
  }
  return out;
}
