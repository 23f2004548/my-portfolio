let loudness=.7
export function volume(percent){loudness=Math.max(0,Math.min(100,percent))/100}
let ctx,
  active = false
export function audio(enabled) {
  active = enabled
  if (active && window.AudioContext) {
    ctx ??= new AudioContext()
    ctx.resume()
    chime()
  }
}
function tone(hz, end, duration, level, delay = 0, type = 'sine') {
  if (!active || !ctx || !loudness) return
  level*=loudness
  const t = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(level, t + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration)
}
export function thock() {
  tone(305 + Math.random() * 55, 88, 0.085, 0.12, 0, 'triangle')
  tone(1410, 490, 0.022, 0.035)
}
export function chime() {
  ;[440, 660, 880].forEach((f, i) => tone(f, f * 1.002, 0.48, 0.043, i * 0.067))
}
