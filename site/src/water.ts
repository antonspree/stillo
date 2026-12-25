// A still surface made of dots. Drops send rings across it, then it comes to rest.
// The same formula moves the pixels (shader) and the floating components (height).

const MAX = 16
const LIFE = 5
const SPEED = 250
const WIDTH = 105
const WAVE = (2 * Math.PI) / 105

type Drop = { x: number; y: number; start: number; force: number }

const vertex = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`
const fragment = `
precision highp float;
uniform vec2 size; uniform float ratio; uniform float time; uniform float night;
uniform vec4 drops[${MAX}];
uniform vec4 words; uniform vec3 ground; uniform vec3 ink; uniform vec3 brand;
float glow(vec2 p, vec2 c, float r) { vec2 d = (p - c) / r; return exp(-dot(d, d)); }
void main() {
  vec2 view = size / ratio;
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / ratio;
  vec2 slope = vec2(0.0); float height = 0.0;
  for (int i = 0; i < ${MAX}; i++) {
    vec4 d = drops[i];
    if (d.w <= 0.0) continue;
    vec2 v = p - d.xy; float r = length(v) + 0.001;
    float w = r - ${SPEED.toFixed(1)} * d.z;
    float a = d.w * exp(-1.05 * d.z) * exp(-(w * w) / ${(WIDTH * WIDTH).toFixed(1)}) * smoothstep(0.0, 40.0, r);
    height += a * cos(w * ${WAVE.toFixed(5)});
    slope += (v / r) * -a * (sin(w * ${WAVE.toFixed(5)}) + 0.32 * (w / ${WIDTH.toFixed(1)}) * cos(w * ${WAVE.toFixed(5)}));
  }
  float edge = smoothstep(0.0, 0.34, 1.0 - p.y / view.y);
  float t = time * 0.12;
  vec3 color = ground;
  float light = 0.55 * glow(p, view * vec2(0.24 + 0.05 * sin(t), 0.16 + 0.05 * cos(t * 1.3)), view.x * 0.30)
              + 0.45 * glow(p, view * vec2(0.80 + 0.04 * cos(t * 0.9), 0.52 + 0.06 * sin(t)), view.x * 0.26);
  color = mix(color, brand, light * mix(0.15, 0.20, night) * edge);
  float shade = dot(slope, normalize(vec2(-0.6, -1.0)));
  color += shade * mix(0.075, 0.06, night) * edge;
  color = mix(color, brand, clamp(height, 0.0, 1.0) * 0.16 * edge);
  vec2 q = p - slope * 13.0;
  vec2 cell = mod(q - vec2(view.x * 0.5, 0.0), 26.0) - 13.0;
  float radius = 1.05 + 1.5 * clamp(abs(height), 0.0, 1.0);
  float spot = 1.0 - smoothstep(radius - 0.65, radius + 0.65, length(cell));
  // The dots fade behind the words so the text stays easy to read.
  vec2 o = (p - words.xy) / words.zw; float hush = 1.0 - 0.94 * exp(-pow(dot(o, o), 2.0));
  float lift = clamp(abs(height) * 1.6, 0.0, 1.0);
  color = mix(color, mix(ink, brand, lift), spot * mix(0.17, 0.85, lift) * edge * hush);
  gl_FragColor = vec4(color, 1.0);
}`

export type Water = { drop: (x: number, y: number, force?: number) => void; destroy: () => void }

export function createWater(host: HTMLElement, canvas: HTMLCanvasElement): Water {
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const drops: Drop[] = []
  const floats = [...host.querySelectorAll<HTMLElement>("[data-float]")].map((el) => ({ el, depth: Number(el.dataset.float), x: 0, y: 0, calm: 0, phase: Math.random() * 6 }))
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false })
  let uniforms: Record<string, WebGLUniformLocation | null> = {}
  let colors: Record<"ground" | "ink" | "brand", number[]> = { ground: [1, 1, 1], ink: [0, 0, 0], brand: [0, 0, 1] }
  const words = host.querySelector<HTMLElement>("[data-words]")
  let calm = [0, 0, 1, 1]
  let night = 0, ratio = 1, width = 0, height = 0, frame = 0, visible = true, quietSince = 0
  const pointer = { x: 0, y: 0, px: 0, py: 0, lastX: 0, lastY: 0 }

  if (gl) {
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const position = gl.getAttribLocation(program, "a")
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      uniforms = Object.fromEntries(["size", "ratio", "time", "night", "drops", "words", "ground", "ink", "brand"].map((name) => [name, gl.getUniformLocation(program, name)]))
    } else canvas.style.display = "none"
  } else canvas.style.display = "none"

  /** Reads the theme, so the water follows every change of the CSS variables. */
  function readColors() {
    const probe = document.createElement("i")
    host.append(probe)
    const read = (name: string) => {
      probe.style.color = `var(--${name})`
      return (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255)
    }
    colors = { ground: read("background"), ink: read("foreground"), brand: read("brand") }
    probe.remove()
    night = colors.ground[0] < 0.5 ? 1 : 0
    // An empty canvas would be black until the next frame.
    draw(performance.now())
  }

  function measure() {
    const box = host.getBoundingClientRect()
    width = box.width
    height = box.height
    ratio = Math.min(devicePixelRatio || 1, 1.75)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    if (words) {
      const b = words.getBoundingClientRect()
      calm = [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2, b.width * 0.56, b.height * 0.62]
    }
    for (const float of floats) {
      const old = float.el.style.transform
      float.el.style.transform = "none"
      const b = float.el.getBoundingClientRect()
      float.x = b.left - box.left + b.width / 2
      float.y = b.top - box.top + b.height / 2
      float.el.style.transform = old
    }
    // An empty canvas would be black until the next frame.
    draw(performance.now())
  }

  function wave(x: number, y: number, now: number) {
    let h = 0, sx = 0
    for (const d of drops) {
      const age = (now - d.start) / 1000
      const r = Math.hypot(x - d.x, y - d.y) + 0.001
      const w = r - SPEED * age
      const a = d.force * Math.exp(-1.05 * age) * Math.exp(-(w * w) / (WIDTH * WIDTH))
      h += a * Math.cos(w * WAVE)
      sx += ((x - d.x) / r) * a * Math.sin(w * WAVE)
    }
    return { h, sx }
  }

  function draw(now: number) {
    while (drops.length && now - drops[0].start > LIFE * 1000) drops.shift()
    if (gl && uniforms.size) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniforms.size, canvas.width, canvas.height)
      gl.uniform1f(uniforms.ratio, ratio)
      gl.uniform1f(uniforms.time, still.matches ? 0 : now / 1000)
      gl.uniform1f(uniforms.night, night)
      const data = new Float32Array(MAX * 4)
      drops.forEach((d, i) => data.set([d.x, d.y, (now - d.start) / 1000, d.force], i * 4))
      gl.uniform4fv(uniforms.drops, data)
      gl.uniform4f(uniforms.words, calm[0], calm[1], calm[2], calm[3])
      for (const name of ["ground", "ink", "brand"] as const) gl.uniform3fv(uniforms[name], colors[name])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (still.matches) return
    pointer.px += (pointer.x - pointer.px) * 0.06
    pointer.py += (pointer.y - pointer.py) * 0.06
    for (const f of floats) {
      // Whatever you touch holds still.
      const touched = f.el.matches(":hover, :focus-within") || f.el.querySelector('[data-state="open"]') !== null
      f.calm += ((touched ? 1 : 0) - f.calm) * 0.12
      const free = 1 - f.calm
      const { h, sx } = wave(f.x, f.y, now)
      const idle = Math.sin(now / 1900 + f.phase)
      const x = pointer.px * f.depth * -22 * free
      const y = (pointer.py * f.depth * -16 + idle * 5 - h * 26) * free
      const turn = (Number(f.el.dataset.turn ?? 0) + idle * 0.5 + sx * 7) * free
      f.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${turn.toFixed(3)}deg) scale(${(1 + f.calm * 0.03).toFixed(4)})`
    }
  }

  function loop(now: number) {
    frame = 0
    if (!visible || document.hidden || still.matches) return
    if (now - quietSince > 6500) drop(width * (0.2 + Math.random() * 0.6), height * (0.25 + Math.random() * 0.5), 0.55)
    draw(now)
    frame = requestAnimationFrame(loop)
  }
  const wake = () => { if (!frame && visible && !document.hidden && !still.matches) frame = requestAnimationFrame(loop) }

  function drop(x: number, y: number, force = 1) {
    if (still.matches) return
    if (drops.length >= MAX) drops.splice(drops.reduce((weak, d, i) => (d.force < drops[weak].force ? i : weak), 0), 1)
    drops.push({ x, y, start: performance.now(), force })
    quietSince = performance.now()
  }

  const at = (event: PointerEvent) => { const box = host.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top] as const }
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const [x, y] = at(event)
    pointer.x = (x / width) * 2 - 1
    pointer.y = (y / height) * 2 - 1
    if (Math.hypot(x - pointer.lastX, y - pointer.lastY) > 95) {
      pointer.lastX = x
      pointer.lastY = y
      drop(x, y, 0.2)
    }
  }
  const press = (event: PointerEvent) => drop(...at(event), 1)
  const leave = () => { pointer.x = 0; pointer.y = 0 }

  host.addEventListener("pointermove", move, { passive: true })
  host.addEventListener("pointerdown", press, { passive: true })
  host.addEventListener("pointerleave", leave)
  document.addEventListener("visibilitychange", wake)
  still.addEventListener("change", wake)
  const sizes = new ResizeObserver(measure)
  sizes.observe(host)
  const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() })
  sight.observe(host)
  const theme = new MutationObserver(readColors)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "class"] })

  measure()
  readColors()
  quietSince = performance.now()
  const first = setTimeout(() => drop(width / 2, height * 0.42, 1.1), 500)
  wake()

  return {
    drop,
    destroy() {
      clearTimeout(first)
      cancelAnimationFrame(frame)
      frame = 0
      visible = false
      sizes.disconnect(); sight.disconnect(); theme.disconnect()
      host.removeEventListener("pointermove", move)
      host.removeEventListener("pointerdown", press)
      host.removeEventListener("pointerleave", leave)
      document.removeEventListener("visibilitychange", wake)
      still.removeEventListener("change", wake)
    },
  }
}
