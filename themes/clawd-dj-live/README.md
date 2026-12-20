# Clawd DJ Live

A live pixel-art theme for the Claude Code desktop app: Clawd, in a mirrored visor and headphones,
plays a DJ set behind a neon booth at a synthwave club at night.

![Pixel Clawd in a visor and headphones at a DJ booth, in front of a striped sunset, city towers and laser beams, with a neon grid floor and a crowd](assets/preview.gif)

> **Unofficial fan theme.** Clawd is Anthropic's mascot. This is our own drawing of it; the theme is
> not made by, endorsed by, or affiliated with Anthropic.

## What it does

- **Clawd plays.** The right claw scratches the record on the right deck, the left rides the mixer,
  and Clawd bobs on every beat. Every eight beats a claw goes up in the air.
- **The club.** A striped sun going down behind the decks, towers with their windows lit, slow lasers
  sweeping the haze, a grid floor running toward you, and a crowd bobbing in front.
- **The booth.** Both records spin, the mixer's knobs light in turn, the crossfader slides, the levels
  on the front dance, and notes drift up off the decks.
- **Press anywhere** and Clawd throws both claws up for a second. **Your pointer** lights the windows near it.
- **Sound** is off until you turn it on with the speaker in the title bar: a soft pulse at 120 beats a
  minute, a hiss like a hi-hat, a low drone, and now and then a note.
- **Calm by design.** Nothing flashes; the beat moves shapes, not brightness. With Reduce Motion on,
  it slows right down, and a still version of the club stands in where shaders don't play.

It's a dark theme for the desktop app (and the mobile app's backdrop). The terminal and editors don't
draw themes.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install clawd-dj-live --marketplace Rayman9053/Maeve
```

From a shell:

```
claude plugin install clawd-dj-live --marketplace Rayman9053/Maeve
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with
`Rayman9053/Maeve`, then **Add plugin**. Restart the app if the theme doesn't show straight away.

To try it from a clone without installing: `claude --plugin-dir themes/clawd-dj-live`.

To remove it: `claude plugin uninstall clawd-dj-live`.

## What is in it

| File | What it does |
| --- | --- |
| `hooks/shader.ts` | The whole moving club, drawn by your graphics card |
| `hooks/scene.js` | The same club held still, for machines where shaders don't play. Generated: don't edit |
| `hooks/register.tsx` | Sets the colors, the backdrop and the sound |
| `hooks/make-colors.js` | Builds the full color set from a few base colors (copied from Claude Code; don't edit) |
| `tools/build.ts` | Runs the shader on the CPU to rewrite `hooks/scene.js` and the previews |

The theme runs no commands and makes no network calls.

## Change it

Edit `hooks/shader.ts`, then from this folder:

```
bun tools/build.ts             # rewrite the still scene to match
bun tools/build.ts --preview   # also redraw assets/preview.png and preview.gif (needs Pillow)
claude plugin validate .       # checks the shader and prints its cost
claude plugin test
```

The colors are the `makeColors` call at the top of `hooks/register.tsx`, and the sound is `SOUND` below it.

## License

MIT. The license covers this code and drawing; it grants nothing in the Clawd character, which
belongs to Anthropic.
