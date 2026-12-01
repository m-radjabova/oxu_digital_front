import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { brand, neutral, semantic, green, red, violet } from '../theme.config.mjs'
const css = readFileSync(new URL('../src/styles/theme-palette.css', import.meta.url), 'utf8')
const index = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
const light = css.split('  .dark,')[0].toLowerCase()
function hasToken(source, name, value) {
  assert.ok(source.toLowerCase().includes(`--color-${name}: ${value.toLowerCase()};`), `${name} matches the central theme`)
}
test('reference brand, background and text colors are exact', () => {
  assert.equal(semantic.canvas.light, '#f5f7fb')
  assert.equal(semantic.surface.light, '#ffffff')
  assert.equal(semantic['surface-muted'].light, '#eff3ff')
  assert.equal(semantic['action-primary'].light.toLowerCase(), '#2563eb')
  assert.equal(brand[500], '#3b82f6')
  assert.equal(brand[900], '#1e3a8a')
  assert.equal(neutral[900], '#0f172a')
  assert.equal(neutral[500], '#64748b')
  assert.equal(neutral[400], '#94a3b8')
})
test('generated light and Tailwind tokens are synchronized', () => {
  for (const [name, values] of Object.entries(semantic)) hasToken(light, name, values.light)
  for (const [shade, value] of Object.entries(brand)) { hasToken(light, `brand-${shade}`, value); hasToken(index, `brand-${shade}`, value) }
  for (const name of ['canvas', 'surface', 'surface-muted', 'action-primary', 'sidebar-active']) hasToken(index, name, semantic[name].light)
})
test('semantic status colors remain separate from the blue brand', () => {
  for (const [name, values, shade] of [['green', green, 600], ['red', red, 500], ['violet', violet, 500]]) hasToken(light, `${name}-${shade}`, values[shade])
  hasToken(light, 'amber-500', '#f59e0b')
  assert.notEqual(violet[500], brand[500])
})
test('dark theme includes all semantic surfaces and readable text tokens', () => {
  const dark = css.split('  .dark,')[1].split('  .dark .theme-fixed')[0]
  for (const [name, values] of Object.entries(semantic)) hasToken(dark, name, values.dark)
})
function luminance(hex) {
  const values = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
  return values[0] * .2126 + values[1] * .7152 + values[2] * .0722
}
function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
test('primary buttons and standard body text meet normal text contrast', () => {
  assert.ok(contrast('#ffffff', semantic['action-primary'].light) >= 4.5)
  assert.ok(contrast(neutral[900], semantic.canvas.light) >= 4.5)
  assert.ok(contrast(neutral[500], semantic.surface.light) >= 4.5)
})

test('selected controls retain readable foreground/background pairs in both themes', () => {
  for (const mode of ['light', 'dark']) {
    const background = semantic['control-active'][mode]
    const foreground = semantic['control-active-text'][mode]
    assert.ok(contrast(foreground, background) >= 4.5, `${mode} selected tab contrast`)
    assert.ok(contrast(foreground, semantic['control-active-hover'][mode]) >= 4.5, `${mode} selected hover contrast`)
  }
})
