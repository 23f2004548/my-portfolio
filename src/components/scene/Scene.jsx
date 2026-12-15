import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useRef, useLayoutEffect } from 'react'
import * as T from 'three'
import gsap from 'gsap'
import MacBook, { screen, tilt } from './MacBook'
import TesseractTotem from './TesseractTotem'
import DeskProps from './DeskProps'
import HoloProjector from './HoloProjector'
import Studio from './Studio'
import { themes } from '../../portfolioData'

function Rig({ focus, mobile }) {
  const { camera, size } = useThree()
  const controls = useRef(),
    first = useRef(true)
  useLayoutEffect(() => {
    const aspect = size.width / size.height
    const dist = focus
      ? Math.max(4.68, 6.7 / aspect) / (2 * Math.tan((Math.PI * camera.fov) / 360))
      : 16 * Math.max(1, (mobile ? 11.62 : 12.22) / (7.68 * aspect))
    const target = focus ? screen.clone() : new T.Vector3(0, mobile ? 1.7 : 1.405, 0)
    const dest = focus
      ? new T.Vector3(0, -Math.sin(tilt), Math.cos(tilt))
      : new T.Vector3(0.048, 0.337, 0.94).normalize()
    dest.multiplyScalar(dist).add(target)
    const cfg = {
      duration: first.current || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.03,
      ease: 'power3.inOut',
    }
    const orbit = controls.current
    orbit.minDistance = 0
    orbit.maxDistance = 100
    const timeline = gsap.timeline({
      onUpdate: () => {
        camera.lookAt(orbit.target)
        camera.updateMatrixWorld()
      },
      onComplete: () => {
        orbit.minDistance = focus ? 0 : dist * 0.68
        orbit.maxDistance = dist * 1.21
        orbit.update()
      },
    })
    timeline
      .to(orbit.target, { x: target.x, y: target.y, z: target.z, ...cfg }, 0)
      .to(camera.position, { x: dest.x, y: dest.y, z: dest.z, ...cfg }, 0)
    first.current = false
    return () => timeline.kill()
  }, [size.width, size.height, focus, mobile, camera])
  return (
    <OrbitControls
      ref={controls}
      enabled={!focus}
      enablePan={false}
      enableDamping
      dampingFactor={0.095}
      minAzimuthAngle={-0.52}
      maxAzimuthAngle={0.52}
      minPolarAngle={0.91}
      maxPolarAngle={1.47}
      zoomSpeed={0.55}
    />
  )
}
export default function Scene({ state, holo }) {
  const tint = state.theme === 'cyber' ? state.project?.color || '#9774ff' : themes[state.theme]
  return (
    <Canvas
      className="studio"
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, 1.65]}
      camera={{ fov: 27, near: 0.1, far: 110, position: [0.6, 5.38, 12.22] }}
      onCreated={({ gl }) => gl.setClearColor('#0d0a19')}
    >
      <Rig focus={state.focus} mobile={state.mobile} />
      <Studio />
      <hemisphereLight args={['#dddfff', '#392544', holo ? 0.14 : 0.82]} />
      <directionalLight position={[2, 6, 4]} intensity={holo ? 0.1 : 1.05} color="#d8dcff" />
      <pointLight position={[0, 2, -0.35]} color="#9675ff" intensity={holo ? 2 : 10} distance={6} />
      <pointLight position={[2.7, 3, -3]} color="#7259ff" intensity={holo ? 2 : 21} distance={9} />
      <MacBook state={state} />
      <DeskProps state={state} tint={tint} dim={!!holo} />
      <TesseractTotem
        color={tint}
        floating={state.floating}
        fast={!!state.project || state.theme !== 'cyber'}
      />
      {holo && <HoloProjector color={tint} project={holo} />}
    </Canvas>
  )
}
