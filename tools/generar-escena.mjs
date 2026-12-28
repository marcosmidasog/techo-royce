// Dibuja el techo y lo guarda como constante en hooks/scene.ts.
// Uso: node tools/generar-escena.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BLUE = '#010207'
const WIDTH = 1600
const HEIGHT = 1000
const LOOP = 24 // segundos: todas las duraciones lo dividen, así el bucle no tiene salto

let seed = 1904
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const taken = []

// Puntos al azar que nunca se pisan, como los agujeros de un techo real.
function place(count, gap) {
  const points = []
  for (let tries = 0; points.length < count && tries < count * 60; tries++) {
    const x = Math.round(rand() * WIDTH)
    const y = Math.round(rand() * HEIGHT)
    if (taken.every(([a, b, g]) => (a - x) ** 2 + (b - y) ** 2 > Math.max(g, gap) ** 2)) {
      taken.push([x, y, gap])
      points.push([x, y])
    }
  }
  return points
}

// Una estrella es un trazo de longitud cero con punta redonda: un path lleva muchas.
function dots(points) {
  let d = ''
  let px = 0
  let py = 0
  for (const [x, y] of points) {
    d += `m${x - px} ${y - py}h0`
    px = x
    py = y
  }
  return d
}

const deal = (points, groups) => Array.from({ length: groups }, (_, g) => points.filter((_, i) => i % groups === g))
const times = [6, 8, 4, 6, 8, 24 / 5]
const twinkle = g => `style="animation-duration:${times[g % times.length]}s;animation-delay:-${(g * 1.7).toFixed(1)}s"`

const big = deal(place(84, 34), 9)
const mid = deal(place(560, 13), 10)
const small = deal(place(1250, 7), 4)

// Punto desenfocado: el mismo trazo apilado, de ancho y tenue a estrecho. Imita un
// desenfoque gaussiano sin filtros, que la app tendría que recalcular en cada fotograma.
const SOFT_SMALL = [[2.4, 0.04], [1.1, 0.09], [0, 0.2]]
const SOFT_MID = [[3.8, 0.035], [2.1, 0.08], [0.8, 0.17], [0, 0.26]]
const soft = (id, d, color, size, layers) =>
  layers
    .map(([extra, opacity], i) => {
      const paint = `stroke="${color}" stroke-width="${(size + extra).toFixed(1)}" opacity="${opacity}"`
      return i === 0 ? `<g ${paint}><path id="${id}" d="${d}"/></g>` : `<use href="#${id}" ${paint}/>`
    })
    .join('')

const smallStars = small
  .map((p, g) => `<g${g % 2 ? ` class="t" ${twinkle(g + 1)}` : ''}>${soft(`p${g}`, dots(p), '#c9d8ff', [0.8, 1, 1.1, 0.9][g], SOFT_SMALL)}</g>`)
  .join('')

const midStars = mid
  .map((p, g) => `<g class="t" ${twinkle(g)}>${soft(`q${g}`, dots(p), '#d6e2ff', [1.2, 1.4, 1.7][g % 3], SOFT_MID)}</g>`)
  .join('')

const bigStars = big
  .map((p, g) => `<g class="b" ${twinkle(g + 3)}>${p.map(([x, y]) => `<use href="#s${(x + y) % 3}" x="${x}" y="${y}"/>`).join('')}</g>`)
  .join('')

// Resplandor desenfocado: caída gaussiana en 16 pasos, sin borde visible.
const softStops = Array.from({ length: 17 }, (_, i) => {
  const r = i / 16
  const o = 0.15 * (Math.exp(-4.2 * r * r) - Math.exp(-4.2)) / (1 - Math.exp(-4.2))
  return `<stop offset="${r.toFixed(3)}" stop-color="#6f97ff" stop-opacity="${o.toFixed(4)}"/>`
}).join('')

// Tela: una baldosa de hilos cruzados con brillo irregular. Solo vectores: la app deja
// quieta toda la escena si lleva filtros de luz (feDiffuseLighting, feSpecularLighting).
const TILE = 192
const LEVELS = [0.25, 0.5, 0.75, 1]
const threads = LEVELS.map(() => '')
for (const way of ['h', 'v']) {
  for (let row = 1; row < TILE; row += 3) {
    for (let at = 0; at < TILE; ) {
      const run = Math.min(TILE - at, 14 + Math.round(rand() * 44))
      const level = Math.floor(rand() * (LEVELS.length + 1)) - 1
      if (level >= 0) threads[level] += way === 'h' ? `M${at} ${row}h${run}` : `M${row} ${at}v${run}`
      at += run
    }
  }
}
const CLOTH = `<pattern id="cloth" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse"><g fill="none" stroke="#6685e6" stroke-width="1.6">${threads
  .map((d, i) => `<path d="${d}" opacity="${LEVELS[i]}"/>`)
  .join('')}</g></pattern>`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
<style>
.t{animation:t 8s ease-in-out infinite}
.b{animation:b 8s ease-in-out infinite}
.g{animation:g ${LOOP}s ease-in-out infinite}
@keyframes t{0%,100%{opacity:1}50%{opacity:.08}}
@keyframes b{0%,100%{opacity:1}50%{opacity:.12}}
@keyframes g{0%,100%{opacity:1}50%{opacity:.35}}
</style>
<defs>
<radialGradient id="halo"><stop offset="0" stop-color="#e6eeff" stop-opacity=".66"/><stop offset=".16" stop-color="#d8e4ff" stop-opacity=".54"/><stop offset=".36" stop-color="#bccfff" stop-opacity=".21"/><stop offset=".62" stop-color="#9dbcff" stop-opacity=".06"/><stop offset="1" stop-color="#8fb2ff" stop-opacity="0"/></radialGradient>
<radialGradient id="side">${softStops}</radialGradient>
${CLOTH}
<g id="s0"><circle r="5" fill="url(#halo)"/></g>
<g id="s1"><circle r="6" fill="url(#halo)"/></g>
<g id="s2"><circle r="7.5" fill="url(#halo)"/></g>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="${BLUE}"/>
<ellipse class="g" cx="30" cy="700" rx="420" ry="480" fill="url(#side)"/>
<ellipse class="g" style="animation-delay:-9s" cx="0" cy="150" rx="380" ry="400" fill="url(#side)"/>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#cloth)" opacity=".036"/>
<g fill="none" stroke-linecap="round">${smallStars}${midStars}</g>
${bigStars}
</svg>`

const out = fileURLToPath(new URL('../hooks/scene.ts', import.meta.url))
writeFileSync(out, `// Generado por tools/generar-escena.mjs. No lo edites a mano.\nexport const SCENE = ${JSON.stringify(svg)}\n`)
if (process.argv[2]) writeFileSync(process.argv[2], svg)
console.log('caracteres', svg.length, 'estrellas', taken.length)
