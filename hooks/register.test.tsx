import { expect, test } from 'claude-code/testing'

import { buildLook } from './look'
import { SCENE } from './scene'

const mount = { plugin: 'techo-royce', surface: 'desktop', component: 'Backdrop' } as const

test('la escena cabe, los colores se pintan y el techo se dibuja', async $ => {
  expect(SCENE.length < 55000).toBe(true)
  expect(buildLook().problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  const ui = await $.ui.mount({ ...mount, props: { scene: 'royce', plugin: 'techo-royce', glass: false } })
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()
})

test('no toca el fondo de otro tema', async $ => {
  const ui = await $.ui.mount({ ...mount, props: { scene: 'midnight', plugin: 'starlight-ceiling', glass: false } })
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})

// Si la escena lleva una etiqueta que la app no admite en movimiento, la deja quieta.
const MOVING = new Set(['svg', 'style', 'defs', 'g', 'path', 'rect', 'circle', 'ellipse', 'use', 'pattern', 'stop', 'linearGradient', 'radialGradient'])

test('la escena solo usa etiquetas que la app anima', async () => {
  const tags = [...SCENE.matchAll(/<([a-zA-Z]+)/g)].map(match => match[1] ?? '')
  expect(tags.filter(tag => !MOVING.has(tag))).toEqual([])
  expect(SCENE.includes('@keyframes')).toBe(true)
})
