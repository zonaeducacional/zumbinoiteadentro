// What the menu's information panel says. Pure: no DOM. The perks and weapons come from the game's own
// tables (src/game/tuning/*), and every number in a sentence is read from them. The sentences themselves
// are kept here, keyed by id, so each id in the tables must have one (tests/infoPanel.test.js checks).
import { tuning as defaultTuning } from '../game/tuning.js';
import { formatPoints, CONTROLS } from './format.js';
import { crateAmmoPrice } from '../game/purchases.js';

// The use key as the Controls tab shows it: keyboard, then touch.
const useKeys = () => { const c = CONTROLS.find((x) => x.id === 'interact'); return `${c.key} no teclado, ${c.touch} no toque`; };

const pts = formatPoints;
const pct = (x) => `${Math.round(x * 100)}%`;
const secs = (n) => `${n} segundo${n === 1 ? '' : 's'}`;

export const TABS = [
  { id: 'controls', label: 'Controles' },
  { id: 'how', label: 'Como funciona' },
  { id: 'perks', label: 'Vantagens' },
  { id: 'weapons', label: 'Armas' },
];

// ---- perks: one line each on what the machine does, keyed by machine id ----
export const PERK_TEXT = {
  secondHelping: (T) => `Aumenta sua vida máxima de ${T.player.health} para ${T.economy.machines.secondHelping.maxHealth}.`,
  shortOrder: (T) => `Recargas levam ${pct(1 - T.economy.machines.shortOrder.reloadScale)} menos tempo.`,
  longHaul: (T) => `Você anda e corre ${pct(T.economy.machines.longHaul.speed - 1)} mais rápido.`,
  jumpStart: (T) => {
    const J = T.economy.machines.jumpStart;
    return `Um golpe fatal deixa você com ${J.health} de vida, imune por ${secs(J.invuln)}, e empurra os zumbis num raio de ${J.radius} m. É consumido ao salvar você e custa ${pts(J.step)} a mais cada vez que comprar de novo.`;
  },
};

// ---- power-ups: what each drop does, keyed by power-up id ----
export const POWERUP_TEXT = {
  resupply: () => 'Recarrega toda a sua munição e granadas.',
  oneTap: (T) => `Todo tiro elimina na hora por ${secs(T.economy.powerups.seconds.oneTap)}.`,
  doubleTime: (T) => `Pontos contam em dobro por ${secs(T.economy.powerups.seconds.doubleTime)}.`,
  flashover: (T) => `Queima os zumbis no mapa. A maioria morre na hora; um brutamontes perde ${pct(T.economy.powerups.bruteShare)} da vida. Você ganha ${pts(T.economy.powerups.flashoverPoints)} pontos.`,
};

// ---- weapons: a one-line character per weapon id, and a heading per class ----
export const WEAPON_TEXT = {
  pistol: () => 'Sua arma inicial. Leve e precisa.',
  revolver: () => 'Seis tiros pesados. Lento para atirar e recarregar.',
  pump: () => 'Disparo amplo, brutal de perto e fraco de longe. Recarrega um cartucho por vez.',
  autoShotgun: () => 'Uma espingarda que dispara rápido. Consome cartuchos depressa.',
  smg: () => 'Rápida e fácil de manter no alvo. Forte de perto.',
  rifle: () => 'Automático com bom alcance e mira firme.',
  battleRifle: () => 'Um tiro por vez, cada um bem pesado. Longo alcance.',
  lmg: (T) => `Fita enorme e fogo contínuo. Lenta para recarregar, e você se move ${pct(1 - T.weapons.table.lmg.moveScale)} mais devagar.`,
  jumper: (T) => `Cada acerto salta em arco para mais ${T.weapons.table.jumper.special.extra} zumbis próximos.`,
  flare: () => 'Lançado em arco. Explode em chamas que queimam os zumbis na área.',
};
export const CLASS_LABELS = {
  pistol: 'Pistolas', revolver: 'Revólveres', shotgun: 'Espingardas', smg: 'Submetralhadoras', rifle: 'Fuzis', lmg: 'Metralhadoras', special: 'Especiais',
};
const CLASS_ORDER = Object.keys(CLASS_LABELS);

// ---- the ammo crate: every price comes from crateAmmoPrice (src/game/purchases.js) ----
// The crate refills the gun in your hand, at that gun's price. An upgraded gun pays crateUpgraded.scale times it, up to crateUpgraded.max.
const WORDS = { 2: 'duas vezes', 3: 'três vezes', 4: 'quatro vezes' };
export const crateStock = (T = defaultTuning) => T.weapons.ids.map((id) => crateAmmoPrice(id, false));
export function crateText(T = defaultTuning) {
  const stock = crateStock(T);
  const lo = Math.min(...stock), hi = Math.max(...stock);
  const U = T.economy.crateUpgraded;
  let t = `A caixa de munição recarrega a arma em suas mãos. Cada arma tem seu próprio preço, de ${lo === hi ? pts(lo) : `${pts(lo)} a ${pts(hi)}`} pontos.`;
  if (U) t += ` Depois de melhorada, custa ${WORDS[U.scale] || `${U.scale} vezes`} esse valor, até ${pts(U.max)}.`;
  return t;
}

// ---- how it works ----
// Each entry builds its sentence from the tables; one that needs a table the game no longer has is dropped.
const HOW = [
  { id: 'points', title: 'Pontos', text: (T) => `Um acerto rende ${pts(T.economy.points.hit)}. Uma eliminação rende ${pts(T.economy.points.kill)}, na cabeça ${pts(T.economy.points.headshotKill)} e corpo a corpo ${pts(T.economy.points.meleeKill)}. Gaste tudo no que está abaixo.` },
  { id: 'doors', title: 'Portas', text: (T) => {
    const v = Object.values(T.world.doors);
    return `Compre uma porta para abrir a próxima área. Elas custam de ${pts(Math.min(...v))} a ${pts(Math.max(...v))}.`;
  } },
  { id: 'power', title: 'Energia', text: () => 'Encontre a chave de energia e ligue-a. É de graça. As máquinas de vantagem e a bancada de melhoria não funcionam sem ela.' },
  { id: 'wall', title: 'Armas na parede', text: () => 'Compre uma arma na parede. Fique perto de uma que você já possui para comprar munição mais barata.' },
  { id: 'box', title: 'Caixa de armas', text: (T) => `${pts(T.economy.box.cost)} pontos por uma arma aleatória que você não está carregando. Pegue em até ${secs(T.economy.box.offer)} ou ela some. A caixa muda de lugar após alguns usos. Funciona sem energia.` },
  { id: 'crate', title: 'Caixa de munição', text: (T) => crateText(T) },
  { id: 'upgrade', title: 'Melhorias', text: (T) => `Leve uma arma até a bancada de melhoria${T.economy.bench ? ` por ${pts(T.economy.bench.cost)} pontos` : ''}. Ela causa mais dano e carrega mais munição. Precisa de energia.` },
  { id: 'armour', title: 'Colete', text: (T) => `Cada placa absorve ${T.touch.plate} de dano. Você pode carregar até ${T.touch.maxPlates}.` },
  { id: 'search', title: 'Vasculhar', text: (T) => `Segure o botão de usar (${useKeys()}) perto de um carro, barril, lixeira, caixote, armário, cômoda, mala ou outro recipiente por ${T.loot.hold} segundos. Cada um pode ser vasculhado uma vez por partida e traz uma recompensa aleatória: munição, pontos, vida, colete, granada, acessório, melhoria, arma rara ou nada.` },
  { id: 'pierce', title: 'Através da fila', text: () => 'As balas atravessam zumbis em fila, perdendo força a cada corpo. Só o primeiro rende pontos de acerto.' },
  { id: 'swipe', title: 'Passando perto', text: () => 'Zumbis podem acertar você se passar colado neles correndo.' },
  { id: 'boards', title: 'Janelas', text: (T) => `Zumbis arrancam tábuas das janelas para entrar. Pregue-as de volta por ${T.world.boards.repairPoints} pontos cada.` },
  { id: 'drops', title: 'Melhorias temporárias', text: () => 'Eliminações às vezes derrubam uma melhoria. Passe por cima antes que desapareça.', list: true },
  { id: 'rounds', title: 'Rodadas', text: (T) => `Cada rodada traz mais zumbis, e tipos mais fortes aparecem conforme você avança. Você tem ${secs(T.round.lull)} de respiro entre as rodadas.` },
];

// ---- build ----
export function howItems(T = defaultTuning) {
  const out = [];
  for (const e of HOW) {
    let text;
    try { text = e.text(T); } catch { continue; }
    const item = { id: e.id, title: e.title, text };
    if (e.list) {
      item.list = T.economy.powerups.kinds.map((id) => ({
        id, name: T.economy.powerups.names[id] || id, text: POWERUP_TEXT[id] ? POWERUP_TEXT[id](T) : '',
      }));
    }
    out.push(item);
  }
  return out;
}

export function perkItems(T = defaultTuning) {
  const M = T.economy.machines;
  return T.economy.machineKinds.map((id) => ({
    id, name: M[id].name, cost: M[id].cost, text: PERK_TEXT[id] ? PERK_TEXT[id](T) : '',
  }));
}

// Where a weapon comes from, as short labels: the start, the wall (with its price), the box, a rare find in a search.
export function weaponSources(d, T = defaultTuning) {
  const s = [];
  if (d.wall && d.wall.cost == null) s.push({ kind: 'start', text: 'Inicial' });
  else if (d.wall && d.wall.cost > 0) s.push({ kind: 'wall', text: `Parede ${pts(d.wall.cost)}` });
  if (d.box > 0) s.push({ kind: 'box', text: 'Caixa' });
  if (T.loot.weapons.includes(d.id)) s.push({ kind: 'find', text: 'Achado raro' });
  return s;
}

// The three bars. Damage counts every pellet of a hit. Each bar is the square root of the value over the
// table's highest, so a 40 and a 140 are both readable beside a 600; the number is printed next to it.
export function weaponStats(d) {
  return {
    damage: { label: 'Dano', value: d.damage * d.pellets, text: d.pellets > 1 ? `${d.damage}×${d.pellets}` : String(d.damage) },
    rate: { label: 'Cadência', value: d.rpm, text: String(d.rpm) },
    mag: { label: 'Carregador', value: d.mag, text: String(d.mag) },
  };
}

export function weaponGroups(T = defaultTuning) {
  const table = T.weapons.table;
  const ids = T.weapons.ids;
  const max = { damage: 0, rate: 0, mag: 0 };
  for (const id of ids) {
    const st = weaponStats(table[id]);
    for (const k of Object.keys(max)) max[k] = Math.max(max[k], st[k].value);
  }
  const byClass = new Map();
  for (const id of ids) {
    const d = table[id];
    const stats = weaponStats(d);
    for (const k of Object.keys(stats)) stats[k].fraction = max[k] > 0 ? Math.sqrt(stats[k].value / max[k]) : 0;
    const item = {
      id, name: d.name, cls: d.cls, sources: weaponSources(d, T), text: WEAPON_TEXT[id] ? WEAPON_TEXT[id](T) : '',
      upgraded: d.upgraded ? d.upgraded.name : null, stats,
      ammo: { stock: crateAmmoPrice(id, false), upgraded: crateAmmoPrice(id, true) },
    };
    if (!byClass.has(d.cls)) byClass.set(d.cls, []);
    byClass.get(d.cls).push(item);
  }
  const order = [...CLASS_ORDER, ...[...byClass.keys()].filter((c) => !CLASS_ORDER.includes(c))];
  return order.filter((c) => byClass.has(c)).map((c) => ({ cls: c, label: CLASS_LABELS[c] || c, items: byClass.get(c) }));
}

export function infoContent(T = defaultTuning) {
  return { how: howItems(T), perks: perkItems(T), weapons: weaponGroups(T) };
}
