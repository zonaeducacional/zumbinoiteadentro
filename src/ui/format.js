// Pure helpers for the HUD and menus: number and prompt formatting, setting limits. No DOM.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// 4350 -> "4 350" (no-break space), the way a price board groups digits.
export function formatPoints(n) {
  const v = Math.round(Number(n) || 0);
  return String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace(/^/, v < 0 ? '-' : '');
}

const DENY = { points: 'Pontos insuficientes', full: 'Munição cheia', locked: 'Trancado', power: 'Precisa de energia', owned: 'Já adquirido', busy: 'Aguarde um momento' };
export const denyText = (reason) => DENY[reason] || 'Indisponível';

// The interact prompt, as parts so the HUD can set the key in a cap. Keyboard (unchanged since the
// slice): "Press F — Ammo · 250". Touch names the on-screen button: "Tap BUY: Ammo — 250". A hold
// (searching, boards) says Hold instead. A door that cannot be opened offers no key and no price:
// "Diner — Locked". Price is omitted for free interactables.
export function interactVerb(focus) {
  if (!focus) return 'USAR';
  if (focus.kind === 'search') return 'VASCULHAR';
  if (focus.kind === 'boards') return 'CONSERTAR';
  if (Number(focus.cost) > 0) return 'COMPRAR';
  if (focus.kind === 'door') return 'ABRIR';
  return 'USAR';
}
export function promptParts(focus, mode = 'keyboard') {
  if (!focus) return null;
  const label = focus.label || focus.kind || 'Usar';
  if (focus.kind === 'lockedDoor') return { key: null, label, cost: null, note: denyText('locked') };
  const cost = Number(focus.cost) > 0 ? formatPoints(focus.cost) : null;
  const hold = Number(focus.hold) > 0;
  if (mode === 'touch') return { pre: hold ? 'Segure ' : 'Toque em ', key: interactVerb(focus), sep: ': ', label, costSep: ' — ', cost };
  return { pre: hold ? 'Segure ' : 'Pressione ', key: 'F', sep: ' — ', label, costSep: ' · ', cost };
}
export function promptString(focus, mode = 'keyboard') {
  const p = promptParts(focus, mode);
  if (!p) return '';
  if (!p.key) return `${p.label} — ${p.note}`;
  return `${p.pre}${p.key}${p.sep}${p.label}${p.cost ? `${p.costSep}${p.cost}` : ''}`;
}

// What an action is called on screen: the key on a keyboard, the button on touch.
const KEYS = {
  move: 'WASD', look: 'Mouse', fire: 'Clique', ads: 'Botão direito', reload: 'R', interact: 'F', jump: 'Espaço', sprint: 'Shift',
  swap: 'Q', melee: 'V', throw: 'G', pause: 'Esc', hint: 'H',
};
const BUTTONS = {
  move: 'Analógico', look: 'Arrastar', fire: 'ATIRAR', ads: 'MIRAR', reload: 'RECARREGAR', interact: 'USAR', jump: 'PULAR', sprint: 'CORRER',
  swap: 'TROCAR', melee: 'FACA', throw: 'GRANADA', pause: 'PAUSA', hint: 'DICA',
};
export function keyLabel(action, touch = false, focus = null) {
  if (touch) return action === 'interact' && focus ? interactVerb(focus) : BUTTONS[action] || String(action).toUpperCase();
  return KEYS[action] || String(action).toUpperCase();
}

// The controls card, one row per action. `key` is the keyboard column, `touch` the touch column.
export const CONTROLS = [
  { id: 'move', name: 'Mover', key: 'W A S D', touch: 'Polegar esquerdo' },
  { id: 'look', name: 'Olhar', key: 'Mouse', touch: 'Arrastar lado direito' },
  { id: 'fire', name: 'Atirar', key: 'Botão esquerdo', touch: 'Toque; segure nas automáticas' },
  { id: 'ads', name: 'Mirar', key: 'Botão direito', touch: 'Botão de mira (toque)' },
  { id: 'reload', name: 'Recarregar', key: 'R', touch: 'Botão de seta circular' },
  { id: 'interact', name: 'Usar / comprar', key: 'F ou E', touch: 'COMPRAR / VASCULHAR' },
  { id: 'jump', name: 'Pular', key: 'Espaço', touch: 'Toque à esquerda ou setas' },
  { id: 'sprint', name: 'Correr', key: 'Shift', touch: 'Analógico até o limite' },
  { id: 'swap', name: 'Trocar arma', key: 'Q, roda, 1 / 2', touch: '⇄ ao lado da munição' },
  { id: 'melee', name: 'Corpo a corpo', key: 'V', touch: 'Botão de lâmina' },
  { id: 'throw', name: 'Arremessar', key: 'G (3 alterna)', touch: 'Botão de granada' },
  { id: 'pause', name: 'Pausar', key: 'Esc ou P', touch: '‖ canto superior' },
  { id: 'hint', name: 'Ocultar dica', key: 'H', touch: 'Toque no ✕' },
];

// The name for a tight space: an upgraded gun's quoted nickname alone ('Ostrander 308 "Iron Vigil"' -> 'Iron Vigil').
export function shortWeaponName(name) {
  const m = /"([^"]+)"/.exec(String(name || ''));
  return m ? m[1] : String(name || '');
}
// True where the readouts should use short names: a touch layout, or a window narrower than 720 px.
export const narrowScreen = (touch) => !!touch || (typeof window !== 'undefined' && window.innerWidth < 720);

// Ammo as shown: numbers, or null for "—" when the weapon module has nothing yet.
export function ammoView(weapon) {
  const a = weapon && weapon.ammo;
  const num = (v) => (Number.isFinite(v) ? v : null);
  return { mag: a ? num(a.mag) : null, reserve: a ? num(a.reserve) : null, name: (weapon && weapon.name) || 'Pistola' };
}

// Rounds left to kill this round (spawned-but-alive plus not yet spawned), or null.
export function remaining(director) {
  if (!director || !Number.isFinite(director.total) || !Number.isFinite(director.spawned)) return null;
  return Math.max(0, director.total - director.spawned + (director.alive || 0));
}

export const SETTING_RANGES = {
  sens: { min: 0.3, max: 2.5, step: 0.05, def: 1 }, // multiplier on the input module's default sensitivity
  fov: { min: 70, max: 100, step: 1, def: 80 },
  volume: { min: 0, max: 1, step: 0.05, def: 1 },
  touchSens: { min: 0.5, max: 2, step: 0.05, def: 1 }, // multiplier on tuning.touch.look
};
export const QUALITIES = ['auto', 'mobile', 'low', 'medium', 'high'];
export const QUALITY_LABELS = { auto: 'Auto', mobile: 'Celular', low: 'Baixo', medium: 'Médio', high: 'Alto' };
// The tier in effect, as shown: "Auto (Phone)" when the benchmark picked it, "Phone" when chosen by hand.
// `tier` is G.quality.tier (never G.quality.name, which reads 'low' on the phone tier).
export const qualityLabel = (tier, auto) => (auto ? `Auto (${QUALITY_LABELS[tier] || tier})` : QUALITY_LABELS[tier] || String(tier));
// A phone on Auto or Phone must tap a heavier tier twice: Low, Medium and High are the desktop tiers.
export const needsQualityConfirm = (current, next, touch) => !!touch && (current === 'auto' || current === 'mobile') && (next === 'low' || next === 'medium' || next === 'high');
export const RESOLUTIONS = ['auto', 0.6, 0.8, 1]; // dynamic, or a render scale to start from
export const GORE = ['full', 'reduced'];
export const GORE_LEVEL = { full: 1, reduced: 0.3 }; // what G.fx.gore holds
export const ASSIST_NAMES = ['Desligado', 'Leve', 'Forte'];
export const RES_RANGE = { min: 0.6, max: 1 };

// Anything stored or typed goes through here: unknown keys and bad values are dropped, numbers clamped.
export function sanitizeSettings(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  if (QUALITIES.includes(o.quality)) out.quality = o.quality;
  if (GORE.includes(o.gore)) out.gore = o.gore;
  if (typeof o.autoFire === 'boolean') out.autoFire = o.autoFire;
  if (typeof o.lefty === 'boolean') out.lefty = o.lefty;
  const num = (v) => (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
  for (const k of Object.keys(SETTING_RANGES)) {
    const n = num(o[k]);
    if (n !== null) out[k] = clamp(n, SETTING_RANGES[k].min, SETTING_RANGES[k].max);
  }
  const a = num(o.assist);
  if (a !== null) out.assist = clamp(Math.round(a), 0, 2);
  if (o.resolution === 'auto') out.resolution = 'auto';
  else { const r = num(o.resolution); if (r !== null) out.resolution = clamp(r, RES_RANGE.min, RES_RANGE.max); }
  return out;
}
