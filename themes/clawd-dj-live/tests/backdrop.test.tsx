import { expect, test } from 'claude-code/testing'

import { SCENE } from '../hooks/scene.js'

const BACKDROP = {
  plugin: 'clawd-dj-live',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'clawd-dj-live', plugin: 'clawd-dj-live', glass: { blur: 0, tint: '#0a0716', opacity: 0.38 } },
} as const

test('the backdrop draws its scene on desktop and mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })

    expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
    await ui.unmount()
  }
})

test('the still scene stays well inside what Desktop draws', async () => {
  expect(SCENE.length).toBeLessThan(100_000)
  expect(SCENE).toContain('preserveAspectRatio="xMidYMid slice"')
  expect(SCENE).not.toContain('<image')
})
