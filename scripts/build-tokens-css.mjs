#!/usr/bin/env node
/**
 * Genera tokens.css (variables CSS para las PWAs) desde tokens.ts.
 *
 * Uso:
 *   node scripts/build-tokens-css.mjs          # reescribe tokens.css
 *   node scripts/build-tokens-css.mjs --check  # falla si tokens.css está desactualizado (CI)
 *
 * Requiere Node >= 22.18 (importa tokens.ts directo, sin build).
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as t from '../tokens.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tokens.css');

// Familias CSS: los nombres de tokens.ts son los PostScript de RN; aquí van los
// `font-family` que declara fonts/fonts.css, con su respaldo del sistema.
const CSS_FONT = {
  display: "'Archivo Black', system-ui, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
  body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};
// 'ArchivoBlack-Regular' -> 'display', etc. (`body` es undefined en tokens.ts = sistema)
const fontKey = (rnFamily) => Object.keys(t.fontFamily).find((k) => t.fontFamily[k] === rnFamily) ?? 'body';

// Lo único que cambia por marca; el resto de AppThemeColors es igual en todas.
// `*Soft` se calcula en CSS con color-mix para que siga al modo del elemento.
const BRAND_KEYS = ['primary', 'primarySoft', 'onPrimary', 'accent', 'accentSoft'];

const decl = (vars, indent = '  ') => Object.entries(vars).map(([k, v]) => `${indent}--${k}: ${v};`).join('\n');
const prefixed = (prefix, obj, unit = '') =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [`${prefix}-${k}`, `${v}${unit}`]));
const shared = (colors) => Object.fromEntries(Object.entries(colors).filter(([k]) => !BRAND_KEYS.includes(k)));

const [first] = Object.values(t.brands);
const base = t.createAppTheme(first);

const shadow = (e) =>
  e.shadowColor ? `0 ${e.shadowOffset.height}px ${e.shadowRadius}px rgba(0, 0, 0, ${e.shadowOpacity})` : 'none';

const typeVars = Object.fromEntries(
  Object.entries(t.type).map(([k, s]) => [
    `type-${k}`,
    `${s.fontWeight ?? 400} ${s.fontSize}px/${s.lineHeight}px var(--font-${fontKey(s.fontFamily)})`,
  ]),
);

const scales = {
  ...prefixed('neutral', t.neutrals),
  ...prefixed('hue', t.hues),
  ...prefixed('space', t.spacing, 'px'),
  ...prefixed('radius', t.radius, 'px'),
  ...prefixed('icon', t.iconSize, 'px'),
  ...prefixed('dur', t.motion.duration, 'ms'),
  ...Object.fromEntries(Object.entries(t.motion.easing).map(([k, v]) => [`ease-${k}`, `cubic-bezier(${v.join(', ')})`])),
  ...Object.fromEntries(Object.entries(t.elevation).map(([k, v]) => [`shadow-${k}`, shadow(v)])),
  ...prefixed('font', CSS_FONT),
  ...typeVars,
};

const light = { ...shared(base.light), 'soft-alpha': `${t.softAlpha.light * 100}%` };
const dark = { ...shared(base.dark), 'soft-alpha': `${t.softAlpha.dark * 100}%` };

// onColor: blanco sobre fondos oscuros, casi-negro sobre claros.
if (t.onColor('#000000') !== t.neutrals[0] || t.onColor('#FFFFFF') !== t.neutrals[950]) throw new Error('onColor invertido');

// Comprobación: lo "compartido" de verdad es igual en todas las marcas.
for (const [name, brand] of Object.entries(t.brands)) {
  const th = t.createAppTheme(brand);
  for (const mode of ['light', 'dark']) {
    const want = JSON.stringify(shared(base[mode]));
    if (JSON.stringify(shared(th[mode])) !== want) throw new Error(`brands.${name}: colores no-marca distintos en ${mode}`);
  }
  if (th.light.onPrimary !== th.dark.onPrimary) throw new Error(`brands.${name}: onPrimary distinto entre modos`);
}

const brandRules = Object.entries(t.brands)
  .map(([name, b]) => {
    const { onPrimary } = t.createAppTheme(b).light;
    return `[data-app="${name}"] {\n${decl({ primary: b.primary, accent: b.accent, onPrimary })}\n}`;
  })
  .join('\n');

const css = `/* GENERADO por scripts/build-tokens-css.mjs desde tokens.ts — no editar a mano. */
/* Uso: <html data-app="varo"> (+ data-theme="light|dark" opcional; sin él sigue al sistema). */

:root {
${decl(scales)}
}

/* ---- Colores: mismas claves que AppThemeColors (tokens.ts) ---- */
:root,
[data-theme="light"] {
  color-scheme: light;
${decl(light)}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${decl(dark, '    ')}
  }
}
[data-theme="dark"] {
  color-scheme: dark;
${decl(dark)}
}

/* Fondos soft: se recalculan en cada frontera de marca o de modo. */
:root,
[data-app],
[data-theme] {
  --primarySoft: color-mix(in srgb, var(--primary) var(--soft-alpha), transparent);
  --accentSoft: color-mix(in srgb, var(--accent) var(--soft-alpha), transparent);
}

/* ---- Marcas ---- */
${brandRules}
`;

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = readFileSync(OUT, 'utf8');
  } catch {}
  if (current !== css) {
    console.error('tokens.css está desactualizado: corre `node scripts/build-tokens-css.mjs` y haz commit.');
    process.exit(1);
  }
  console.log('tokens.css al día.');
} else {
  writeFileSync(OUT, css);
  console.log('tokens.css regenerado desde tokens.ts.');
}
