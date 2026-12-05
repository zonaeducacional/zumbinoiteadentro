import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TIPS, TIP_MS, tipText, tipIndex } from '../src/ui/loading.js';
import { tuning } from '../src/game/tuning.js';

const root = resolve(import.meta.dirname, '..');
const all = (touch) => TIPS.map((t) => tipText(t, touch)).join('\n');

describe('loading screen tips', () => {
  it('has 10 to 12 tips, each a short line, rotating every 4 s', () => {
    expect(TIPS.length).toBeGreaterThanOrEqual(10);
    expect(TIPS.length).toBeLessThanOrEqual(12);
    expect(TIP_MS).toBe(4000);
    for (const t of TIPS) {
      expect(typeof t.key).toBe('string');
      expect(t.key.length).toBeLessThanOrEqual(110);
      if (t.touch) expect(t.touch.length).toBeLessThanOrEqual(110);
    }
  });

  it('quotes the tuning, not made-up numbers', () => {
    const e = tuning.economy, w = tuning.world;
    const text = all(false);
    expect(text).toContain(`acerto rende ${e.points.hit} pontos, eliminação ${e.points.kill} e tiro na cabeça ${e.points.headshotKill}`);
    expect(text).toContain(`com faca rendem ${e.points.meleeKill}`);
    expect(text).toContain(`caixa de armas custa ${e.box.cost}`);
    expect(text).toContain(`até ${e.box.offer} segundos`);
    expect(text).toContain(`melhora qualquer arma por ${e.bench.cost}`);
    expect(text).toContain(`lanchonete custa ${w.doors.d1}`);
    expect(text).toContain(`${w.boards.repairPoints} pontos por tábua, até ${w.boards.repairCapPerRound} por rodada`);
    expect(text).toContain(`Pistola custa ${e.wallAmmo.cost}`);
    expect(text).toContain(`Pistola custa ${e.crateAmmo.pistol}`);
    expect(text).toMatch(/caixa de munição .*recarrega sua arma/);
    expect(text).toContain(`por ${e.powerups.ttl} segundos`);
    expect(text).toContain(`equipar até ${['zero', 'uma', 'duas', 'três', 'quatro'][tuning.touch.maxPlates]}`);
    expect(text).toMatch(/não dá para atirar enquanto corre/);
  });

  it('names keys on a keyboard and buttons on touch', () => {
    expect(all(false)).toMatch(/aperte V/);
    expect(all(false)).toMatch(/Segure F para vasculhar/);
    expect(all(false)).toMatch(/Segure Shift/);
    const touch = all(true);
    expect(touch).not.toMatch(/\b(aperte V|Segure F|Shift)\b/);
    expect(touch).toMatch(/Segure VASCULHAR/);
    expect(touch).toMatch(/Segure CONSERTAR/);
    expect(touch).toMatch(/Empurre o direcional/);
  });

  it('starts from the clock and walks every tip in turn', () => {
    const n = TIPS.length;
    expect(tipIndex(0, 0)).toBe(0);
    expect(tipIndex(5000, 0)).toBe(5 % n);
    const seen = new Set();
    for (let s = 0; s < n; s++) seen.add(tipIndex(123456789, s));
    expect(seen.size).toBe(n);
  });
});

describe('loading screen build inputs', () => {
  it('the inlined art is small enough and the placeholder is tiny', () => {
    const art = readFileSync(resolve(root, 'assets/keyart/keyart-1280.webp'));
    const lqip = readFileSync(resolve(root, 'assets/keyart/keyart-lqip.webp'));
    expect(art.subarray(8, 12).toString()).toBe('WEBP');
    expect(art.length).toBeLessThanOrEqual(150 * 1024);
    expect(lqip.length).toBeLessThanOrEqual(2048);
    const og = readFileSync(resolve(root, 'assets/keyart/og.jpg'));
    expect(og[0]).toBe(0xff); expect(og[1]).toBe(0xd8); // JPEG
    expect(og.length).toBeLessThanOrEqual(300 * 1024);
  });

  it('index.html carries the link-preview meta and the hooks main.js and the build need', () => {
    const html = readFileSync(resolve(root, 'src/index.html'), 'utf8');
    for (const s of [
      'property="og:image" content="https://zonaeducacional.github.io/zumbinoiteadentro/og.jpg"', 'property="og:image:width" content="1200"',
      'property="og:image:height" content="630"', 'name="twitter:card" content="summary_large_image"',
      'name="twitter:site" content="@ethanplusai"', 'name="twitter:creator" content="@ethanplusai"',
      'property="og:url" content="https://zonaeducacional.github.io/zumbinoiteadentro/"', 'name="theme-color"', 'rel="icon" type="image/svg+xml" href="data:',
      'id="boot"', 'id="boot-bar"', 'id="boot-label"', '<!--LOADING_CSS-->', '<!--LOADING_JS-->', '<!--INLINE_JS-->',
    ]) expect(html).toContain(s);
  });
});
