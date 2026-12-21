/* Short scanner beep (Web Audio), as in the prototype */
let ctx: AudioContext | undefined
export function beep() {
  try {
    ctx = ctx || new AudioContext()
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = 'square'; o.frequency.value = 1850; g.gain.value = 0.04
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.07)
  } catch { /* audio unavailable */ }
}
