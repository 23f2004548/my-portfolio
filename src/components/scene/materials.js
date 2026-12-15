import * as T from 'three'
import { useMemo } from 'react'

export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function slab(w, h, d, r = 0.05, b = 0.008, segments = 4) {
  const path = new T.Shape()
  const x = w / 2 - b,
    y = h / 2 - b
  path.moveTo(-x + r, -y)
  path.lineTo(x - r, -y)
  path.quadraticCurveTo(x, -y, x, -y + r)
  path.lineTo(x, y - r)
  path.quadraticCurveTo(x, y, x - r, y)
  path.lineTo(-x + r, y)
  path.quadraticCurveTo(-x, y, -x, y - r)
  path.lineTo(-x, -y + r)
  path.quadraticCurveTo(-x, -y, -x + r, -y)
  const g = new T.ExtrudeGeometry(path, {
    depth: d - 2 * b,
    bevelSegments: 1,
    bevelThickness: b,
    bevelSize: b,
    curveSegments: segments,
  })
  return g.center()
}
export function useSlab(...args) {
  return useMemo(() => slab(...args), args)
}
export function halo(c, x, y, rx, ry, color, mid = 0) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, mid, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
export const glow = paint(128, 128, (c) => halo(c, 64, 64, 64, 64, '#ffffff'))
export const soft = paint(128, 128, (c) => halo(c, 64, 64, 64, 64, '#ffffff', 0.45))
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
