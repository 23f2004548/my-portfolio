import * as T from 'three'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { halo, paint, rng, soft } from './materials'

function evening(c, w, h,room) {
  const day=room==='Day',sunset=room==='Sunset'
  const random = rng(829)
  const bg = c.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, day?'#495b7a':sunset?'#3e2944':'#070815')
  bg.addColorStop(0.55, day?'#8295b4':sunset?'#935064':'#201c38')
  bg.addColorStop(1, '#604583')
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  halo(c, 1090, 955, 920, 600, '#6551bf99')
  halo(c, 459, 931, 402, 457, '#ff805750')
  c.save()
  c.filter = 'blur(7px)'
  for (let x of [100, 410, 747, 1130, 1400]) {
    c.fillStyle = '#120f2666'
    c.fillRect(x, 0, 12, h)
  }
  c.fillStyle = '#090919'
  c.fillRect(1440, 0, 980, 1280)
  const sky = c.createLinearGradient(0, 400, 0, 967)
  sky.addColorStop(0, day?'#67abe3':sunset?'#68376c':'#0b1029')
  sky.addColorStop(0.58, day?'#addef9':sunset?'#ff9851':'#292765')
  sky.addColorStop(1, day?'#fff0c9':sunset?'#ffd4ab':'#90629f')
  c.fillStyle = sky
  c.fillRect(1490, 0, 900, h)
  for (let i = 0; i < 3; i++) {
    for (let x = 1490; x < 2400; ) {
      const width = 30 + random() * 100,
        y = 580 + random() * 280 + 100 * i
      c.fillStyle = ['#19183a', '#10152e', '#0d0c21'][i]
      c.fillRect(x, y, width, 540)
      for (let j = x + 12; j < x + width - 8; j += 16)
        for (let k = y + 16; k < 1170; k += 23) {
          if (random() < 0.27) {
            c.fillStyle = ['#b8adfe', '#8994ff', '#eeab97', '#ffcf94', '#5e7cee'][
              Math.floor(random() * 5)
            ]
            c.globalAlpha = 0.35 + random() * 0.65
            c.fillRect(j, k, random() * 11 + 4, random() * 7 + 6)
            c.globalAlpha = 1
          }
        }
      x += width + 4
    }
  }
  c.fillStyle = '#070818'
  c.fillRect(1810, 0, 40, h)
  c.fillRect(1440, 1030, 970, 130)
  for (let y = 5; y < 610; y += 52) {
    c.fillStyle = '#060516bf'
    c.fillRect(1470, y, 930, 27)
  }
  c.restore()
  for (let i = 0; i < 47; i++) {
    const x = 1495 + random() * 505,
      y = 684 + random() * 328
    if (Math.abs(x - 1830) < 35) continue
    const r = 4 + random() * 9
    halo(c, x, y, r * 2, r * 2, random() < 0.46 ? '#ffc29e9a' : '#92a2ff9c', 0.24)
  }
  halo(c, 1530, 1135, 500, 390, '#805aff80')
}
function wood(c, w, h) {
  const random = rng(42)
  c.fillStyle = '#2a2434'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 36000; i++) {
    const x = random() * w,
      y = random() * h
    c.fillStyle = random() > 0.54 ? '#e0a58011' : '#04020724'
    c.fillRect(x, y, random() * 184, 0.25 + random() * 1.8)
  }
  for (let y = 0; y < h; y += 167) {
    c.fillStyle = '#100c2070'
    c.fillRect(0, y, w, 2)
  }
}
export function Shadow({ x = 0, z = 0, w, d, opacity = 0.8 }) {
  return (
    <mesh position={[x, 0.008, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial transparent map={soft} depthWrite={false} color="#05030d" opacity={opacity} />
    </mesh>
  )
}
export default function Studio({room}) {
  const scene = useThree((s) => s.scene)
  const wall=useMemo(()=>paint(2400,1200,(...args)=>evening(...args,room)),[room])
  useEffect(()=>()=>wall.dispose(),[wall])
  const [desk, env] = useMemo(() => {
    const e = paint(1024, 512, (c, w, h) => {
      c.fillStyle = '#343452'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#c9c8e6'
      c.fillRect(0, 80, w, 80)
      c.fillStyle = '#ffe3c9'
      c.fillRect(50, 60, 130, 178)
      c.fillStyle = '#afacff'
      c.fillRect(600, 140, 200, 120)
      c.fillStyle = '#171522'
      c.fillRect(0, 280, w, h)
    })
    e.mapping = T.EquirectangularReflectionMapping
    return [paint(2048, 1280, wood), e]
  }, [])
  useEffect(() => {
    scene.environment = env
    scene.environmentIntensity = 0.75
    return () => {
      scene.environment = null
    }
  }, [scene, env])
  return (
    <>
      <mesh position={[0, 4, -6]}>
        <planeGeometry args={[24, 12]} />
        <meshBasicMaterial map={wall} />
      </mesh>
      <mesh position={[0, 0, 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial map={desk} roughness={0.53} metalness={0.18} />
      </mesh>
      <Shadow w={9} d={6.3} z={1} />
      {[-2.25, -0.75, 0.75, 2.25].map((x) => (
        <Shadow key={x} x={x} w={3.6} d={5.45} z={1} />
      ))}
    </>
  )
}
