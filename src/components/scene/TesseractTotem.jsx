import * as T from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { glow } from './materials'
import { Shadow } from './Studio'

export function Beam({ a, b, r = 0.01, color, opacity = 1 }) {
  const [mid, q, len] = useMemo(() => {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b)
    return [
      u.clone().lerp(v, 0.5),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize()),
      u.distanceTo(v),
    ]
  }, [...a, ...b])
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={T.AdditiveBlending}
      />
    </mesh>
  )
}
export function Spark({ color, size = 1, opacity = 0.6, position }) {
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial
        color={color}
        map={glow}
        opacity={opacity}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
      />
    </sprite>
  )
}
// Project the 16 vertices after a rotation in the XW plane.
const vertices = Array.from({ length: 16 }, (_, i) => [1, 2, 4, 8].map((mask) => (i & mask ? 1 : -1)))
const edges = vertices.flatMap((_, i) => [1, 2, 4, 8].filter((j) => !(i & j)).map((j) => [i, i + j]))
const axis = new T.Vector3(0, 1, 0)
function Hypercube({ color, fast }) {
  const lines = useRef(),
    light = useRef(),
    aura = useRef(),
    spheres = useRef(),
    stars = useRef(),
    phase = useRef(0)
  const [points, dummy, v] = useMemo(
    () => [vertices.map(() => new T.Vector3()), new T.Object3D(), new T.Vector3()],
    [],
  )
  useFrame(({ clock }, dt) => {
    phase.current += dt * (fast ? 0.94 : 0.47)
    const t = phase.current,
      angle = 0.34 * Math.sin(t),
      s = Math.sin(angle),
      c = Math.cos(angle)
    vertices.forEach(([x, y, z, w], i) => {
      const p = points[i].set(x * c - w * s, y, z).multiplyScalar(0.94 / (2.69 + x * s + w * c))
      dummy.position.copy(p)
      dummy.scale.setScalar(0.031 + 0.007 * Math.sin(clock.elapsedTime * 2 + i))
      dummy.updateMatrix()
      spheres.current.setMatrixAt(i, dummy.matrix)
      stars.current.children[i].position.copy(p)
    })
    edges.forEach(([i, j], idx) => {
      v.subVectors(points[i], points[j])
      const len = v.length()
      dummy.position.lerpVectors(points[i], points[j], 0.5)
      dummy.quaternion.setFromUnitVectors(axis, v.normalize())
      for (const [mesh, r] of [
        [lines, 0.012],
        [light, 0.004],
        [aura, 0.041],
      ]) {
        dummy.scale.set(r, len, r)
        dummy.updateMatrix()
        mesh.current.setMatrixAt(idx, dummy.matrix)
      }
    })
    for (const m of [lines, light, aura, spheres]) m.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      {[
        [lines, color, 0.93],
        [light, '#e9efff', 0.69],
        [aura, color, 0.088],
      ].map(([ref, hue, opacity], i) => (
        <instancedMesh key={i} ref={ref} args={[null, null, 32]} frustumCulled={false}>
          <cylinderGeometry args={[1, 1, 1, 6, 1, true]} />
          <meshBasicMaterial
            color={hue}
            transparent
            opacity={opacity}
            depthWrite={false}
            blending={T.AdditiveBlending}
          />
        </instancedMesh>
      ))}
      <instancedMesh ref={spheres} args={[null, null, 16]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <group ref={stars}>
        {vertices.map((_, i) => (
          <Spark key={i} color={color} size={0.36} opacity={0.84} />
        ))}
      </group>
    </>
  )
}
export default function TesseractTotem({ color, floating, fast }) {
  const cube = useRef(),
    body = useRef(),
    core = useRef()
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    body.current.position.y = T.MathUtils.damp(
      body.current.position.y,
      floating ? 0.58 + 0.11 * Math.sin(t * 1.8) : 0,
      3.3,
      dt,
    )
    cube.current.position.y = 1.56 + Math.sin(t * 1.55) * 0.068
    cube.current.rotation.y += dt * (fast ? 0.62 : 0.16)
    cube.current.rotation.z = 0.23 + 0.14 * Math.cos(t * 0.5)
    core.current.scale.setScalar(1 + 0.25 * Math.sin(t * 3))
  })
  return (
    <group position={[4.52, 0, -0.64]}>
      <Shadow w={3.1} d={3} />
      <group ref={body}>
        {[
          [0.89, 0.18, 0.11, '#242339'],
          [0.84, 0.045, 0.215, color],
          [0.86, 0.075, 0.275, '#504961'],
          [0.73, 0.025, 0.322, '#151429'],
        ].map(([r, h, y, col], i) => (
          <mesh key={i} position-y={y}>
            <cylinderGeometry args={[r, r, h, 64]} />
            <meshStandardMaterial
              metalness={0.74}
              roughness={0.34}
              color={col}
              emissive={i === 1 ? col : '#000'}
              emissiveIntensity={2}
            />
          </mesh>
        ))}
        {[0.69, 0.47, 0.39].map((r) => (
          <mesh key={r} position-y={0.34} rotation-x={Math.PI / 2}>
            <torusGeometry args={[r, 0.009, 5, 64]} />
            <meshBasicMaterial color={color} />
          </mesh>
        ))}
        <pointLight position-y={1.08} color={color} intensity={6} distance={4} />
        <Spark position={[0, 0.45, 0]} color={color} size={1.76} opacity={0.6} />
        <group ref={cube} rotation={[0.28, 0.63, 0.23]}>
          <Hypercube color={color} fast={fast} />

          <group ref={core}>
            <Spark color={color} size={1.8} opacity={0.37} />
            <Spark color={color} size={0.46} />
            <mesh>
              <octahedronGeometry args={[0.085]} />
              <meshBasicMaterial color="#f4eaff" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}
