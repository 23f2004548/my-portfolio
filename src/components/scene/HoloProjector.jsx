import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Beam, Spark } from './TesseractTotem'

export default function HoloProjector({ color, project }) {
  const ref = useRef()
  const layers = project.steps.map((_, i) =>
    Array.from({ length: 4 }, (_, j) => [(i - 1) * 1.57, (j - 1.5) * 0.29, ((j % 2) - 0.5) * 0.16]),
  )
  useFrame(({ clock }) => {
    ref.current.rotation.y = 0.16 * Math.sin(clock.elapsedTime * 1.4)
  })
  return (
    <group ref={ref} position={[0, 1.01, 2.18]}>
      <pointLight color={color} intensity={3} distance={3} />
      {layers.map((layer, i) =>
        layer.map((p, j) => (
          <group key={i + '-' + j}>
            <mesh position={p}>
              <icosahedronGeometry args={[0.063, 1]} />
              <meshBasicMaterial color="#dcfcff" />
            </mesh>
            <Spark position={p} color={color} size={0.38} opacity={0.78} />
            <Beam a={[0, -0.82, 0]} b={p} color={color} r={0.009} opacity={0.27} />
            {layers[i + 1]?.map((q, k) => (
              <Beam key={k} a={p} b={q} r={0.008} color={color} opacity={0.84} />
            ))}
          </group>
        )),
      )}
    </group>
  )
}
