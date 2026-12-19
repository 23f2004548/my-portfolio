import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useRef, useLayoutEffect, useState, useEffect } from 'react'
import * as T from 'three'
import gsap from 'gsap'
import MacBook, { screen, tilt } from './MacBook'
import TesseractTotem from './TesseractTotem'
import DeskProps from './DeskProps'
import HoloProjector from './HoloProjector'
import Studio from './Studio'
import { themes } from '../../portfolioData'

function Rig({ focus, mobile, projecting, panelHeight, app, still }) {
  const { camera, size, invalidate } = useThree()
  const controls = useRef(),
    first = useRef(true)
  useLayoutEffect(() => {
    const aspect = size.width / size.height
    // Match the projected 16:10 display to the space between the bezel and controls.
    const sideControls = aspect >= 1.67
    const screenWidth = sideControls
      ? Math.min(size.height * 0.933 * 1.6, size.width - 116)
      : Math.min(size.width * 0.946, (size.height - 76) * 1.6)
    const focusHeight = (6.1 * size.height) / Math.max(screenWidth, 1)
    const compact = mobile && aspect < 1 && !projecting
    // Raise the camera during a projection so the display clears the floating graph.
    const deskHeight = compact
      ? Math.max(6.36 / aspect, panelHeight + 3.2)
      : Math.max(projecting ? 7.6 : 6.38, (mobile ? 8 : 10.95) / aspect)
    const dist = (focus ? focusHeight : deskHeight) / (2 * Math.tan((Math.PI * camera.fov) / 360))
    const target = focus ? screen.clone() : new T.Vector3(0, compact ? panelHeight * 0.35 : 1.5, 0)
    if (focus && !sideControls) {
      const down = Math.max(0, 57 - (size.height - screenWidth / 1.6) / 2)
      target.addScaledVector(
        new T.Vector3(0, Math.cos(tilt), Math.sin(tilt)),
        (down * focusHeight) / size.height,
      )
    }
    const dest = focus
      ? new T.Vector3(0, -Math.sin(tilt), Math.cos(tilt))
      : new T.Vector3(mobile ? 0 : 0.032, projecting ? 0.43 : 0.208, 0.978).normalize()
    dest.multiplyScalar(dist).add(target)
    const cfg = {
      duration:
        first.current || still || mobile || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.48,
      ease: 'power3.inOut',
    }
    const orbit = controls.current
    orbit.minDistance = 0
    orbit.maxDistance = Infinity
    const timeline = gsap.timeline({
      onUpdate: () => {
        camera.updateProjectionMatrix()
        camera.lookAt(orbit.target)
        camera.updateMatrixWorld()
        invalidate()
      },
      onComplete: () => {
        orbit.minDistance = focus ? 0 : dist * 0.68
        orbit.maxDistance = dist * 1.21
        orbit.update()
      },
    })
    if (focus && cfg.duration) {
      timeline.to(camera,{zoom:0.983,duration:.19,ease:'sine.out'},0)
        .to(camera,{zoom:1,duration:.29,ease:'sine.inOut'},.19)
    } else camera.zoom=1
    timeline
      .to(orbit.target, { x: target.x, y: target.y, z: target.z, ...cfg }, 0)
      .to(camera.position, { x: dest.x, y: dest.y, z: dest.z, ...cfg }, 0)
    first.current = false
    return () => timeline.kill()
  }, [size.width, size.height, focus, mobile, projecting, camera, panelHeight, app, still])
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
function Laptop({ state, holo, onReady }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => onReady(true))
    return () => cancelAnimationFrame(frame)
  }, [onReady])
  const { width, height } = useThree((s) => s.size)
  // Size the physical lid and the HTML display together, keeping the hinge fixed.
  const portrait = state.mobile && height > width && !holo
  const panelHeight = portrait ? T.MathUtils.clamp((3.25 * height) / width, 3.8125, 6.5) : 3.8125
  return (
    <>
      <Rig app={state.focus?state.app:null} still={state.prefs.still}
        focus={state.focus && !state.mobile}
        mobile={state.mobile}
        projecting={!!holo}
        panelHeight={panelHeight}
      />
      <MacBook state={state} panelHeight={panelHeight} />
    </>
  )
}
export default function Scene({ state, holo, onReady }) {
  const [hidden,setHidden]=useState(document.hidden)
  useEffect(()=>{
    const update=()=>setHidden(document.hidden)
    document.addEventListener('visibilitychange',update)
    return ()=>document.removeEventListener('visibilitychange',update)
  },[])
  // Camera tween invalidates frames explicitly. The focused DOM desktop can then paint independently.
  const [hour,time]=useState(()=>new Date().getHours())
  useEffect(()=>{const id=setInterval(()=>time(new Date().getHours()),60000);return()=>clearInterval(id)},[])
  const room=state.prefs.room && state.prefs.room!=='Auto'?state.prefs.room:hour<6||hour>=20?'Night':hour>=17?'Sunset':'Day'
  const day=room==='Day',sunset=room==='Sunset'
  const idle=state.closed||state.focus||state.prefs.still||!!state.panel
  const tint = state.theme === 'cyber' ? state.project?.color || '#9774ff' : themes[state.theme]
  return (
    <Canvas
      className="studio"
      frameloop={state.full || hidden ? 'never' : idle ? 'demand' : 'always'}
      style={state.full ? { visibility: 'hidden', pointerEvents: 'none', height: '100dvh' } : undefined}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, state.mobile ? 1 : 1.35]}
      camera={{ fov: 15, near: 0.1, far: 240, position: [0.78, 6.55, 23.7] }}
      onCreated={({ gl }) => gl.setClearColor('#0d0a19')}
    >
      <Laptop state={state} holo={holo} onReady={onReady} />
      <Studio room={room} />
      <hemisphereLight args={[day?'#ebfaff':sunset?'#ffc59f':'#dddfff', '#392544', holo ? 0.14 : day?1.45:0.82]} />
      <directionalLight position={[2, 6, 4]} intensity={holo ? 0.1 : day?2.3:1.05} color={sunset?"#ffaf65":"#d8dcff"} />
      <pointLight position={[0, 2, -0.35]} color="#9675ff" intensity={holo ? 2 : 10} distance={6} />
      <pointLight position={[2.7, 3, -3]} color="#7259ff" intensity={holo ? 2 : 21} distance={9} />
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
