import * as T from 'three'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { paint, glow, useSlab } from './materials'
import { Shadow } from './Studio'
import { Spark } from './TesseractTotem'
import { chime } from '../../utils/soundEngine'

function Rod({ a, b, r = 0.049, color = '#262432' }) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b)
  return (
    <mesh
      position={u.clone().lerp(v, 0.5)}
      quaternion={new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.clone().sub(u).normalize(),
      )}
    >
      <cylinderGeometry args={[r, r, u.distanceTo(v), 14]} />
      <meshStandardMaterial color={color} roughness={0.31} metalness={0.8} />
    </mesh>
  )
}
function Lamp({ color, dim }) {
  const a = [0, 0.12, 0],
    b = [-0.78, 2.23, 0],
    d = [0.62, 3.85, 0]
  return (
    <group position={[-5.03, 0, -1.43]}>
      <Shadow w={3.3} d={2.9} />
      <mesh position-y={0.11}>
        <cylinderGeometry args={[0.81, 0.93, 0.18, 48]} />
        <meshStandardMaterial color="#24232b" metalness={0.7} />
      </mesh>
      <Rod a={a} b={b} r={0.095} />
      <Rod a={b} b={d} r={0.084} />
      <Rod a={[0.16, 0.12, 0]} b={[-0.55, 2.22, 0]} />
      <Rod a={[-0.56, 2.19, 0]} b={[0.69, 3.61, 0]} />
      {[a, b, d].map((p, i) => (
        <group key={i} position={p}>
          <Rod a={[0, 0, -0.13]} b={[0, 0, 0.13]} r={0.15} />
          <Rod a={[0, 0, 0.13]} b={[0, 0, 0.16]} r={0.075} color="#cf9167" />
        </group>
      ))}
      <group position={d} rotation={[-0.39, -0.06, 0.56]}>
        <mesh position-y={-0.17}>
          <cylinderGeometry args={[0.21, 0.29, 0.46, 40]} />
          <meshStandardMaterial color="#22212b" metalness={0.58} roughness={0.29} />
        </mesh>
        <mesh position-y={-0.62}>
          <cylinderGeometry args={[0.29, 0.75, 0.54, 48, 1, true]} />
          <meshStandardMaterial color="#252330" side={T.DoubleSide} metalness={0.57} roughness={0.32} />
        </mesh>
        <mesh position-y={-0.89} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.746, 0.025, 8, 48]} />
          <meshStandardMaterial color="#a06d50" />
        </mesh>
        <mesh position-y={-0.885}>
          <cylinderGeometry args={[0.731, 0.731, 0.017, 48]} />
          <meshBasicMaterial color={dim ? '#b08570' : color === '#ffac63' ? '#fff3cb' : color} />
        </mesh>
        <Spark position={[0.05, -1.38, 0.62]} color={color} size={2.8} opacity={dim ? 0.07 : 0.22} />
        <pointLight position-y={-1.28} color={color} intensity={dim ? 1 : 13} distance={6} />
      </group>
      <pointLight position={[0.9, 1.57, 0.72]} color={color} intensity={dim ? 1 : 10} distance={5} />
    </group>
  )
}
const pointer = {
  onPointerOver: (e) => {
    e.stopPropagation()
    document.body.style.cursor = 'pointer'
  },
  onPointerOut: () => {
    document.body.style.cursor = ''
  },
}
function Mug({ floating }) {
  const mug = useRef(),
    steam = useRef()
  const print = useMemo(
    () =>
      paint(400, 220, (c) => {
        c.fillStyle = '#efe6e5'
        c.textAlign = 'center'
        c.font = 'bold 146px monospace'
        c.fillText('</>', 200, 157)
      }),
    [],
  )
  const shape = useMemo(
    () =>
      [
        [0, 0],
        [0.4, 0],
        [0.48, 0.034],
        [0.51, 0.12],
        [0.54, 1],
        [0.537, 1.029],
        [0.524, 1.04],
        [0.49, 1.033],
        [0.486, 1],
        [0.45, 0.16],
        [0, 0.16],
      ].map((p) => new T.Vector2(...p)),
    [],
  )
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    mug.current.position.y = T.MathUtils.damp(
      mug.current.position.y,
      floating ? 0.68 + 0.08 * Math.sin(2 * t) : 0,
      4,
      dt,
    )
    steam.current.children.forEach((s, i) => {
      const y = (i / 17 + t * 0.46) % 1
      s.position.set(
        Math.sin(i * 87) * 0.19 + Math.sin(y * 9 + i) * 0.076,
        1.02 + y * 0.91,
        Math.cos(i * 95) * 0.18,
      )
      s.scale.set(0.18 + y * 0.14, 0.4, 1)
      s.material.opacity = 0.115 * Math.sin(y * Math.PI)
    })
  })
  return (
    <group position={[-4.19, 0, 1.26]}>
      <Shadow w={2} d={1.88} />
      <group ref={mug} rotation-y={0.26}>
        <mesh>
          <latheGeometry args={[shape, 48]} />
          <meshStandardMaterial color="#232129" roughness={0.32} />
        </mesh>
        <mesh position={[-0.53, 0.55, 0]}>
          <torusGeometry args={[0.325, 0.078, 12, 36]} />
          <meshStandardMaterial color="#272632" roughness={0.29} />
        </mesh>
        <mesh position-y={0.96}>
          <cylinderGeometry args={[0.49, 0.49, 0.011, 48]} />
          <meshStandardMaterial color="#231310" metalness={0.3} roughness={0.14} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.548, 0.535, 0.333, 28, 1, true, -0.62, 1.24]} />
          <meshBasicMaterial map={print} transparent depthWrite={false} opacity={0.83} />
        </mesh>
        <group ref={steam}>
          {Array.from({ length: 17 }, (_, i) => (
            <sprite key={i}>
              <spriteMaterial map={glow} transparent depthWrite={false} color="#fff0e2" />
            </sprite>
          ))}
        </group>
      </group>
    </group>
  )
}
function Card({ id, state }) {
  const compact = useThree(({ size }) => size.width < 768 && size.width < size.height)
  const x = compact ? (id ? 1.24 : -1.24) : 4.12 + id * 0.075
  const z = compact ? 4.55 : 1.16 + id * 1.11
  const angle = compact ? (id ? -0.13 : 0.13) : 0.29 - id * 0.18
  const ref = useRef(),
    body = useRef(),
    busy = useRef(false)
  const color = id ? '#a78bff' : '#78d6ff',
    title = id ? 'AI-LAB.key' : 'RESUME.key'
  const card = useSlab(1.52, 0.91, 0.044, 0.075, 0.009)
  const map = useMemo(
    () =>
      paint(600, 360, (c, w, h) => {
        c.fillStyle = '#10172e'
        c.beginPath()
        c.roundRect(0, 0, w, h, 32)
        c.fill()
        c.strokeStyle = color
        c.lineWidth = 6
        c.stroke()
        c.fillStyle = color
        c.font = 'bold 61px monospace'
        c.fillText(title, 43, 271)
        for (let i = 0; i < 6; i++) {
          c.fillRect(44 + i * 15, 58, 10, 59)
        }
        c.lineWidth = 4
        for (let i = 0; i < 3; i++) {
          c.beginPath()
          c.arc(499, 112, 15 + i * 18, -0.9, 0.9)
          c.stroke()
        }
        c.fillRect(42, 300, 511, 3)
      }),
    [id],
  )
  useFrame(({ clock }, dt) => {
    if (busy.current) return
    body.current.position.y = T.MathUtils.damp(
      body.current.position.y,
      state.floating ? 0.66 + 0.09 * Math.sin(clock.elapsedTime * 2 + id) : 0,
      4,
      dt,
    )
  })
  function insert(e) {
    e.stopPropagation()
    if (busy.current || e.delta > 5) return
    busy.current = true
    document.body.style.cursor = ''
    chime()
    const el = ref.current
    const tl = gsap.timeline({ onComplete: () => (busy.current = false) })
    tl.to(body.current.position, { y: 0, duration: 0.35 }, 0)
      .to(el.rotation, { y: 0, duration: 0.5 }, 0)
      .to(el.position, { x: 4.27, z: 0.47, y: 0.24, duration: 0.56, ease: 'power2.out' }, 0)
      .to(el.position, { x: 3.39, y: 0.096, duration: 0.35 })
      .call(() => state.run(id ? 'projects' : 'open resume'))
      .to(el.position, { x: 4.25, duration: 0.3 }, '+=.23')
      .to(el.position, { x, z, y: 0.04, duration: 0.57 })
      .to(el.rotation, { y: angle, duration: 0.4 }, '-=.4')
  }
  return (
    <group ref={body}>
      <group
        ref={ref}
        position={[x, 0.04, z]}
        scale={compact ? 1.38 : 1}
        rotation-y={angle}
        onClick={insert}
        {...pointer}
      >
        <mesh geometry={card} rotation-x={-Math.PI / 2}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.53}
            opacity={0.82}
            transparent
          />
        </mesh>
        <mesh position-y={0.024} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.51, 0.9]} />
          <meshBasicMaterial map={map} transparent />
        </mesh>
        <pointLight color={color} position-y={0.16} intensity={0.16} distance={1.4} />
      </group>
    </group>
  )
}
export default function DeskProps({ state, tint, dim }) {
  return (
    <>
      <Lamp color={state.theme === 'cyber' ? '#ffac63' : tint} dim={dim} />
      <Mug floating={state.floating} />
      <Card state={state} id={0} />
      <Card state={state} id={1} />
    </>
  )
}
