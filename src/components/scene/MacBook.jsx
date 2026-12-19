import * as T from 'three'
import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { useFrame,useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import Desktop from '../os/Desktop'
import { useSlab, slab, paint } from './materials'

const rows = [
  'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
  '~ 1 2 3 4 5 6 7 8 9 0 - = delete:1.6',
  'tab:1.6 Q W E R T Y U I O P [ ] ∖',
  'caps:1.85 A S D F G H J K L : " return:1.75',
  'shift:2.4 Z X C V B N M , . / shift:2.2',
  'fn ctrl opt ⌘:1.3 Space:5 ⌘:1.3 opt ← ↕ →',
]
const keys = rows.flatMap((row, i) => {
  const items = row.split(' ').map((s) => s.split(/:(?=\d)/))
  const u = 5.28 / items.reduce((n, [, w]) => n + Number(w || 1), 0)
  let x = -2.64
  return items.map(([label, w]) => {
    const width = Number(w || 1) * u
    x += width
    return {
      label,
      x: x - width / 2,
      z: i === 0 ? -0.913 : -0.623 + (i - 1) * 0.347,
      w: width - 0.034,
      h: i === 0 ? 0.21 : 0.311,
    }
  })
})
const caps = slab(1, 1, 0.054, 0.112, 0.009, 2)
const dummy = new T.Object3D()
function Keyboard() {
  const invalidate=useThree(s=>s.invalidate)
  const ref = useRef(),
    pulse = useRef({}),
    light = useRef(),
    well = useSlab(5.36, 2.12, 0.016, 0.081, 0.004)
  const legends = useMemo(
    () =>
      paint(2112, 840, (c, w) => {
        c.fillStyle = '#f9f5ff'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        for (const key of keys) {
          c.font = (key.label.length > 1 ? 27 : 39) + 'px Arial'
          if (key.label !== 'Space') c.fillText(key.label, w / 2 + 400 * key.x, 421 + 400 * key.z)
        }
      }),
    [],
  )
  useEffect(() => {
    function press(e) {
      const key =
        {
          Backspace: 'delete',
          Enter: 'return',
          ' ': 'Space',
          ArrowLeft: '←',
          ArrowRight: '→',
          ArrowUp: '↕',
          ArrowDown: '↕',
          Escape: 'esc',
          Control: 'ctrl',
          Alt: 'opt',
          Meta: '⌘',
          CapsLock: 'caps',
          ';': ':',
        }[e.key] || e.key
      const idx = keys.findIndex((k) => k.label.toLowerCase() === key.toLowerCase())
      if (idx >= 0) {
        pulse.current[idx] = 1
        light.current.position.set(keys[idx].x, 0.14, keys[idx].z)
        light.current.intensity = 0.65;invalidate()
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [])
  const dark = new T.Color('#161522'),
    bright = new T.Color('#20defa')
  useFrame((_, dt) => {
    const mesh = ref.current
    light.current.intensity *= Math.exp(-dt * 10)
    if (mesh.instanceColor && !Object.keys(pulse.current).length) return
    keys.forEach((k, i) => {
      const v = pulse.current[i] || 0
      dummy.position.set(k.x, 0.025 - v * 0.028, k.z)
      dummy.rotation.x = -Math.PI / 2
      dummy.scale.set(k.w, k.h, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, dark.clone().lerp(bright, v * 0.83))
      if (v > 0) {
        pulse.current[i] = Math.max(0, v - dt * 5)
      } else delete pulse.current[i]
    })
    if(Object.keys(pulse.current).length)invalidate()
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  })
  return (
    <group position={[0, 0.178, 0.22]}>
      <mesh rotation-x={-Math.PI / 2} geometry={well}>
        <meshStandardMaterial color="#05050a" />
      </mesh>
      <instancedMesh ref={ref} args={[caps, null, keys.length]}>
        <meshStandardMaterial roughness={0.62} />
      </instancedMesh>
      <mesh position={[0, 0.054, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[5.28, 2.1]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} />
      </mesh>
      <pointLight ref={light} color="#22edff" intensity={0} distance={0.65} />
    </group>
  )
}
export const tilt = -0.294
export const screen = new T.Vector3(
  0,
  0.206 + 2.02 * Math.cos(tilt) - 0.065 * Math.sin(tilt),
  -1.04 + 2.02 * Math.sin(tilt) + 0.065 * Math.cos(tilt),
)
export default function MacBook({ state, panelHeight }) {
  const hinge=useRef(null)
  const invalidate=useThree(s=>s.invalidate)
  useEffect(()=>{
    const target=hinge.current.rotation
    const anim=gsap.to(target,{x:state.closed?Math.PI/2:tilt,duration:state.prefs.still||matchMedia('(prefers-reduced-motion:reduce)').matches?0:.74,ease:'power3.inOut',onUpdate:()=>invalidate()})
    return ()=>anim.kill()
  },[state.closed,state.prefs.still,invalidate])
  const lidHeight = panelHeight + 0.2275
  const pixels = state.mobile ? 420 : 1120
  const base = useSlab(6.36, 4.12, 0.154, 0.22, 0.026),
    lid = useSlab(6.36, lidHeight, 0.095, 0.16, 0.015)
  const trim = useSlab(6.33, lidHeight - 0.03, 0.026, 0.16, 0.005),
    track = useSlab(2.52, 1.43, 0.013, 0.091, 0.003)
  const lip = useSlab(1.04, 0.058, 0.018, 0.027, 0.003)
  const grille = useMemo(
    () =>
      paint(84, 640, (c) => {
        c.fillStyle = '#080917'
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 99; j++) {
            c.beginPath()
            c.arc(5 + i * 6.5, 4 + j * 6.4, 2, 0, 7)
            c.fill()
          }
      }),
    [],
  )
  const panel = useRef()
  return (
    <group>
      <group
        onClick={(e) => {
          if (e.delta < 5) state.zoom()
        }}
      >
        <mesh geometry={base} position={[0, 0.099, 1]} rotation-x={-Math.PI / 2}>
          <meshStandardMaterial color="#777788" metalness={0.68} roughness={0.38} />
        </mesh>
        <mesh geometry={lip} position={[0, 0.154, 3.055]}>
          <meshStandardMaterial color="#292831" />
        </mesh>
        <mesh geometry={track} rotation-x={-Math.PI / 2} position={[0, 0.175, 2.12]}>
          <meshStandardMaterial color="#292938" />
        </mesh>
        <mesh
          geometry={track}
          scale={[0.991, 0.984, 1]}
          rotation-x={-Math.PI / 2}
          position={[0, 0.177, 2.12]}
        >
          <meshStandardMaterial color="#707080" metalness={0.66} roughness={0.39} />
        </mesh>
        <Keyboard />
        {[-2.925, 2.925].map((x) => (
          <mesh key={x} position={[x, 0.178, 0.23]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.29, 2.04]} />
            <meshBasicMaterial transparent map={grille} />
          </mesh>
        ))}
        <mesh position={[0, 0.175, -1.003]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.088, 0.088, 5.7, 24]} />
          <meshStandardMaterial color="#191825" metalness={0.6} />
        </mesh>
      </group>
      <group ref={hinge} position={[0, 0.26, -1.04]} rotation-x={Math.PI/2}>
        <mesh geometry={lid} position={[0, lidHeight / 2, 0]}>
          <meshStandardMaterial color="#a7a7b5" metalness={0.76} roughness={0.26} />
        </mesh>
        <mesh ref={panel} geometry={trim} position={[0, lidHeight / 2, 0.047]}>
          <meshBasicMaterial color="#06060a" />
        </mesh>
        <Html
          transform
          position={[0, lidHeight / 2, 0.065]}
          distanceFactor={(6.1 * 400) / pixels}
          occlude={[panel]}
          zIndexRange={[50, 1]}
        >
          {!state.full && !state.closed && (
            <Desktop {...state} displaySize={{ width: pixels, height: (pixels * panelHeight) / 6.1 }} />
          )}
        </Html>
        <mesh position={[0, lidHeight - 0.055, 0.063]}>
          <circleGeometry args={[0.024, 16]} />
          <meshBasicMaterial color="#343246" />
        </mesh>
      </group>
    </group>
  )
}
