// CPU stand-in for 'claude-code/shader', scalars only, to preview the scene.
export let time = 0
export let still = 0
export let size: any = { x: 1600, y: 1000 }
export let pointers: any[] = []
export const setFrame = (t: number, w: number, h: number, ptrs: any[] = []) => { time = t; size = { x: w, y: h }; pointers = ptrs }
export const abs = Math.abs, floor = Math.floor, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt
export const fract = (x: number) => x - Math.floor(x)
export const min = Math.min, max = Math.max
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi)
export const vec4 = (r: number, g: number, b: number, a: number) => [r, g, b, a]
export const picture = (fn: any) => ({ fn })
export const shader = (o: any) => o
