import type { ElementConstructor, EngineInterface, Register, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

const SCENE_NAME = 'clawd-dj-live'

// Deep violet surfaces from the club at night, with neon roles: pink for the accent, a cool mint
// for success, and red, amber and violet kept as themselves.
const { theme, problems } = makeColors({
  label: 'Clawd DJ Live',
  only: 'dark',
  roles: { accent: '#f06fb5', danger: '#ff5e6b', success: '#5ee6c2', warning: '#ffcc66', pro: '#9d8cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d0820',
        'surface-1': '#130d2a',
        'surface-2': '#191233',
        'surface-3': '#20173d',
        'text-primary': '#f6f0fa',
        'text-secondary': '#d6cde3',
        'text-muted': '#a096b6',
      },
    },
  },
})

// No blur on the glass: blurring a moving backdrop costs CPU on every change underneath.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#0a0716', opacity: 0.38 } },
}

// The theme's sound, made by the desktop app from these numbers once the person turns theme sound
// on with the speaker in the title bar: a soft pulse at the set's 120 beats a minute, a hiss like
// a closed hi-hat, a low drone, and now and then a note from an A minor chord. Quiet, for hours.
const SOUND: ThemeSound = {
  ambience: {
    reverb: 0.45,
    layers: [
      { wave: 'sine', drone: true, notes: ['A1'], gain: 0.06, tremolo: { hz: 2, depth: 0.7 } },
      { wave: 'pink', drone: true, gain: 0.035, filter: { type: 'bandpass', hz: 6000, to: 9000 }, tremolo: { hz: 4, depth: 0.8 } },
      { wave: 'sine', drone: true, notes: ['A2', 'E3'], gain: 0.03 },
      { wave: 'triangle', notes: ['A4', 'C5', 'E5', 'G5', 'A5'], scatter: 0.05, attack: 0.01, release: 1.4, gain: 0.05 },
    ],
  },
  cues: {
    click: { reverb: 0.3, layers: [{ wave: 'sine', notes: ['A4', 'C5', 'E5', 'A5'], attack: 0.003, release: 0.3, gain: 0.12 }] },
    send: { reverb: 0.4, layers: [{ wave: 'triangle', notes: ['E5', 'A5'], step: 0.07, attack: 0.003, release: 0.35, gain: 0.12 }] },
    done: { reverb: 0.5, layers: [{ wave: 'triangle', notes: ['A4', 'C5', 'E5', 'A5'], step: 0.08, attack: 0.004, release: 0.9, gain: 0.12 }] },
    ask: { reverb: 0.4, layers: [{ wave: 'sine', notes: ['E5', 'G5'], step: 0.15, attack: 0.003, release: 0.6, gain: 0.13 }] },
    error: { reverb: 0.3, layers: [{ wave: 'sine', notes: ['A2'], glide: -5, attack: 0.01, release: 0.5, gain: 0.25 }] },
  },
}

// Set once a Claude Code from before theme sound has refused it.
let isSoundRefused = false

// The theme stands for the session; send it again when a client attaches, so one that joins late
// gets it too.
async function applyLook($: EngineInterface): Promise<void> {
  let set: Awaited<ReturnType<EngineInterface['theme']['set']>> | undefined

  if (!isSoundRefused) {
    try {
      set = await $.theme.set({ ...LOOK, sound: SOUND })
    } catch {
      isSoundRefused = true
    }
  }
  set ??= await $.theme.set(LOOK)

  $.ui.status(set.isDrawn ? undefined : set.reason)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await applyLook($)

    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const result = await next(e)

    await applyLook($)

    return result
  })

  // Drawn once. The shader (./shader.ts) plays the club live on the graphics card; the Svg is the
  // same club held still, for a Claude Code from before shaders, for Reduce Motion and for a weak
  // graphics card. Never redraw it on a timer: each redraw blanks the backdrop.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const still = (
      <Svg
        source={SCENE}
        alt="A pixel-art club at night: a striped sunset behind city towers, laser beams, and a neon grid floor, with an orange blocky Clawd in a mirrored visor and headphones playing two turntables behind a DJ booth while a crowd dances in front"
      />
    )
    // The engine finds the file by reading this source: the element must be named Shader and the
    // path written out as a string.
    const { Shader } = $.ui.resolve(e) as unknown as { Shader?: ElementConstructor<{ module: string }> }

    return Shader === undefined ? still : <Shader module="./shader.ts">{still}</Shader>
  })
}
