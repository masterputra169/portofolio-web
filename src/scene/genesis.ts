import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RGBShiftShader } from 'three/examples/jsm/shaders/RGBShiftShader.js'
import { bus } from './bus'
import * as S from './shaders'

/**
 * The Genesis scene, version 3 (DESIGN.md, "Scene 3D"). Three streams of hex digits, one per lane, flow into
 * the genesis block; each project is an obsidian block whose seams glow in its lane's colour, and the block on
 * screen opens and projects that project's own screenshot. The chain ends at the empty frame of the next block.
 * Everything GSAP animates lives in `state`, on a `BlockRig`, or on a link's `draw`.
 */

export type Lane = 'crypto' | 'dev' | 'ai'
export type SceneProject = { title: string; lane: Lane; shot?: { src: string; width: number; height: number } }

export type BlockRig = {
  group: THREE.Group
  slabs: Array<{ mesh: THREE.Mesh; normal: THREE.Vector3 }>
  core: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  color: THREE.Color
  base: THREE.Vector3
  /** 0..1 powered: the seams glow */
  on: number
  /** 0..1 scale-in */
  scale: number
  /** 0..1 this project is on screen: the slabs part and the hologram plays (smoothed) */
  lit: number
  label: THREE.CanvasTexture
  labelCanvas: HTMLCanvasElement
}

type Holo = {
  group: THREE.Group
  screen: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  cone: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  tex: THREE.Texture | null
  asked: boolean
  w: number
  h: number
}

/** GPU milliseconds per frame, where EXT_disjoint_timer_query_webgl2 exists (Chrome and Edge); null elsewhere. */
class GpuTimer {
  ms: number | null = null
  private ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null
  private query: WebGLQuery | null = null
  private open = false
  constructor(private gl: WebGL2RenderingContext) {
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  }
  reset() { this.ms = null }
  begin() {
    const { gl, ext } = this
    if (!ext) return
    if (this.query) {
      if (!gl.getQueryParameter(this.query, gl.QUERY_RESULT_AVAILABLE)) return
      const v = gl.getQueryParameter(this.query, gl.QUERY_RESULT) / 1e6
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && v > 0) this.ms = this.ms === null ? v : this.ms * 0.9 + v * 0.1
      gl.deleteQuery(this.query)
    }
    this.query = gl.createQuery()
    if (!this.query) return
    gl.beginQuery(ext.TIME_ELAPSED_EXT, this.query)
    this.open = true
  }
  end() {
    if (this.open && this.ext) this.gl.endQuery(this.ext.TIME_ELAPSED_EXT)
    this.open = false
  }
}

/** Where the camera stands: `target` is held at (nx, ny) in screen space, `d` away, looking along yaw/pitch. */
type Shot = { target: THREE.Vector3; d: number; yaw: number; pitch: number; nx: number; ny: number }

const FLOOR = -1.18
const SIZE = 1.34
const FOV = 40
const TAN = Math.tan((FOV * Math.PI) / 360)
const DEG = Math.PI / 180

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t) }
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const css = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new THREE.Color(v || fallback)
}

/**
 * Quality steps, sharpest first. `scale` is rendered pixels per CSS pixel: above 1 on an ordinary laptop screen the
 * scene is supersampled, which is what keeps thin glowing edges and the text on the blocks crisp. Effects go before
 * resolution: a picture below the screen's own resolution is the last resort.
 */
const LEVELS = [
  { scale: 2, samples: 4, bloom: 0.5, points: 1 },
  { scale: 1.5, samples: 4, bloom: 0.5, points: 1 },
  { scale: 1.25, samples: 4, bloom: 0.45, points: 1 },
  { scale: 1, samples: 4, bloom: 0.4, points: 0.7 },
  { scale: 1, samples: 2, bloom: 0.3, points: 0.5 },
  { scale: 0.85, samples: 2, bloom: 0, points: 0.4 },
]

export class GenesisScene {
  readonly state = {
    /** 1 while the camera sits close to the genesis block, 0 at the hero framing */
    intro: 1,
    flow: 0.3,
    spread: 2.4,
    alpha: 0,
    bloom: 0,
    exposure: 1,
    /** pulses travelling along the links */
    packets: 0,
    /** the shockwave on the floor: radius and strength */
    ripple: 0,
    rippleA: 0,
    /** the pillar of light over a freshly mined genesis block */
    pillar: 0,
  }
  readonly blocks: BlockRig[] = []
  readonly links: Array<{ draw: number }> = []
  /** the WebGL renderer name, for the terminal's `gpu` command */
  readonly gpu: string

  private renderer: THREE.WebGLRenderer
  private composer!: EffectComposer
  private bloomPass!: UnrealBloomPass
  private rgbPass!: ShaderPass
  private level = 1
  /** the sharpest step this GPU is still allowed to try; rises when a step proved too slow */
  private ceiling = 0
  private timer: GpuTimer
  private points!: THREE.Points
  private slow = 0
  private seen = 0
  private last = 0
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private raf = 0
  private time = 0
  private prog = 0
  private stream: Record<string, THREE.IUniform>
  private floor: Record<string, THREE.IUniform>
  private link: Record<string, THREE.IUniform>
  private pillar: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private sky: THREE.Mesh
  private next = new THREE.Group()
  private nextMat: THREE.MeshBasicMaterial
  private dust: THREE.Points
  private holos: Array<Holo | null> = []
  private chain = new THREE.Group()
  private pts: THREE.Vector3[] = []
  private pointer = new THREE.Vector2()
  private pointerS = new THREE.Vector2()
  private ray = new THREE.Raycaster()
  private hit = new THREE.Vector3(999, 999, 0)
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  private scrollS = 0
  private outroS = 0
  private focusS = 0
  private velS = 0
  private cam: Shot = { target: new THREE.Vector3(), d: 5, yaw: 0, pitch: 0, nx: 0, ny: 0 }
  private camReady = false
  private visible = true
  private io: IntersectionObserver
  private colors: Record<Lane | 'acc', THREE.Color>
  private trash: Array<{ dispose(): void }> = []
  private dead = false

  constructor(
    private canvas: HTMLCanvasElement,
    private projects: SceneProject[],
    private opts: { mobile: boolean; onGiveUp?: (why: string) => void },
  ) {
    const C = (this.colors = { crypto: css('--crypto', '#F5B83D'), dev: css('--dev', '#5AA9FF'), ai: css('--ai', '#B7F05A'), acc: css('--acc', '#FF6A1F') })
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
    const gl = this.renderer.getContext()
    const dbg = gl.getExtension('WEBGL_debug_renderer_info')
    this.gpu = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '')
    const strong = /nvidia|geforce|rtx|radeon (rx|pro)|apple m\d|apple gpu/i.test(this.gpu)
    this.level = opts.mobile ? 2 : strong ? 0 : 2
    this.ceiling = opts.mobile ? 1 : 0
    this.timer = new GpuTimer(gl as WebGL2RenderingContext)
    this.renderer.setClearColor(0x050609, 1)
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 220)

    this.buildEnvironment()
    this.sky = this.buildSky()

    /* ---------- the chain: genesis, one block per project, and the frame of the next one ---------- */
    const count = Math.min(projects.length + 1, S.MAX - 1)
    for (let i = 0; i <= count; i++) this.pts.push(new THREE.Vector3(i * 3.1, Math.sin(i * 0.9) * 0.14, -i * 1.3))
    this.scene.add(this.chain)
    const slab = this.keep(new RoundedBoxGeometry(SIZE - 0.27, SIZE - 0.27, 0.13, 4, 0.045))
    const cube = this.keep(new THREE.BoxGeometry(1, 1, 1))
    const shell = this.keep(new THREE.MeshPhysicalMaterial({ color: 0x2a2d36, metalness: 0.72, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.5 }))
    const N = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))
    for (let i = 0; i < count; i++) {
      const color = i === 0 ? C.acc : C[projects[i - 1].lane]
      const group = new THREE.Group()
      const labelCanvas = document.createElement('canvas')
      labelCanvas.width = labelCanvas.height = 512
      const label = this.keep(new THREE.CanvasTexture(labelCanvas))
      label.colorSpace = THREE.SRGBColorSpace
      label.anisotropy = 8
      const front = this.keep(shell.clone())
      front.emissive.set(0xffffff)
      front.emissiveMap = label
      // sample the label one mip sharper than the default, so the text stays readable at a distance
      front.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= texture2D( emissiveMap, vEmissiveMapUv, -0.5 ).rgb;') }
      const slabs = N.map((normal, k) => {
        const mesh = new THREE.Mesh(slab, k === 0 ? front : shell)
        mesh.lookAt(normal)
        group.add(mesh)
        return { mesh, normal }
      })
      const core = new THREE.Mesh(cube, this.keep(new THREE.ShaderMaterial({
        vertexShader: S.coreVert, fragmentShader: S.coreFrag,
        uniforms: { uCol: { value: color.clone() }, uI: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 0 } },
      })))
      group.add(core)
      group.position.copy(this.pts[i])
      group.scale.setScalar(0.001)
      this.chain.add(group)
      const rig: BlockRig = { group, slabs, core, color, base: this.pts[i], on: 0, scale: 0, lit: 0, label, labelCanvas }
      this.blocks.push(rig)
      this.drawLabel(rig, i, i === 0 ? 'mining…' : 'pending')
      this.holos.push(i > 0 && projects[i - 1].shot ? this.buildHolo(color, projects[i - 1].shot!) : null)
      this.links.push({ draw: 0 })
    }

    this.nextMat = this.keep(new THREE.MeshBasicMaterial({ color: C.acc.clone(), transparent: true }))
    for (const [k, w] of [[1, 0.028], [0.56, 0.02]]) {
      const frame = new THREE.Group()
      for (const axis of [0, 1, 2]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const bar = new THREE.Mesh(cube, this.nextMat)
        const h = (SIZE * k) / 2
        const at = [0, 0, 0], size = [w, w, w]
        size[axis] = SIZE * k + w
        at[(axis + 1) % 3] = a * h
        at[(axis + 2) % 3] = b * h
        bar.position.set(at[0], at[1], at[2])
        bar.scale.set(size[0], size[1], size[2])
        frame.add(bar)
      }
      this.next.add(frame)
    }
    this.next.position.copy(this.pts[count])
    this.chain.add(this.next)

    this.link = this.buildLinks(count)
    this.floor = this.buildFloor()
    this.stream = this.buildStreams()
    this.dust = this.buildDust()

    this.pillar = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(3, 16).translate(0, 8, 0)), this.additive(S.beamVert, S.pillarFrag, { uTint: { value: C.acc.clone() }, uA: { value: 0 } }))
    this.pillar.position.set(0, FLOOR, 0)
    this.pillar.renderOrder = -1
    this.scene.add(this.pillar)

    this.buildPost()
    this.onContextLost = this.onContextLost.bind(this)
    this.onPointer = this.onPointer.bind(this)
    this.frame = this.frame.bind(this)
    canvas.addEventListener('webglcontextlost', this.onContextLost)
    window.addEventListener('resize', this.onResize)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting })
    this.io.observe(canvas)
  }

  private keep<T extends { dispose(): void }>(x: T): T {
    this.trash.push(x)
    return x
  }

  private additive(vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    return this.keep(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))
  }

  /** A small light studio, rendered once into a reflection map: this is what makes dark blocks look like glass. */
  private buildEnvironment() {
    const room = new THREE.Scene()
    const plane = new THREE.PlaneGeometry(1, 1)
    const box = (color: THREE.ColorRepresentation, power: number, pos: [number, number, number], w: number, h: number) => {
      const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
      m.position.set(...pos)
      m.scale.set(w, h, 1)
      m.lookAt(0, 0, 0)
      room.add(m)
    }
    room.background = new THREE.Color(0x10131b)
    box(0xf2f5ff, 6, [-3, 8, 4], 8, 2.4)
    box(0xdfe6ff, 1.1, [-8, 3, 8], 5, 6)
    box(0xffffff, 2.2, [6, 7, -5], 5, 0.8)
    box(this.colors.acc, 5, [9, 1.2, -4], 3, 5)
    box(this.colors.dev, 3.2, [-9, 1, -3], 1.4, 7)
    box(0xffe2c8, 2, [-5, 1.5, 9], 0.5, 6)
    // tilted strip lights on the visitor's side: they draw the diagonal sheen across the dark front faces
    for (const [az, w, power] of [[0.32, 0.6, 1.2], [0.06, 0.25, 2.8], [-0.14, 1.1, 0.9], [-0.38, 0.22, 3.2], [-0.62, 0.5, 1.5], [-1.1, 0.8, 1]]) {
      const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe9edff).multiplyScalar(power), side: THREE.DoubleSide }))
      m.position.set(Math.sin(az) * 10, -0.6, Math.cos(az) * 10)
      m.lookAt(0, 0, 0)
      m.rotateZ(0.42)
      m.scale.set(w, 9, 1)
      room.add(m)
    }
    const pm = new THREE.PMREMGenerator(this.renderer)
    const rt = this.keep(pm.fromScene(room, 0.025))
    this.scene.environment = rt.texture
    pm.dispose()
    plane.dispose()
    room.traverse((o) => ((o as THREE.Mesh).material as THREE.Material | undefined)?.dispose())
  }

  private buildSky() {
    const rt = this.keep(new THREE.WebGLRenderTarget(1536, 768, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping }))
    const mat = new THREE.ShaderMaterial({ vertexShader: S.quadVert, fragmentShader: S.skyFrag, uniforms: { uWarm: { value: this.colors.acc }, uCold: { value: this.colors.dev } }, depthTest: false })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    const s = new THREE.Scene()
    s.add(quad)
    this.renderer.setRenderTarget(rt)
    this.renderer.render(s, new THREE.Camera())
    this.renderer.setRenderTarget(null)
    quad.geometry.dispose()
    mat.dispose()
    const dome = new THREE.Mesh(
      this.keep(new THREE.SphereGeometry(100, 48, 24)),
      this.keep(new THREE.ShaderMaterial({
        uniforms: { uSky: { value: rt.texture } }, side: THREE.BackSide, depthWrite: false,
        vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying vec3 vD; uniform sampler2D uSky; void main(){ vec3 d = normalize(vD); vec2 uv = vec2(atan(d.x, -d.z) / 6.28318 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159 + .5); vec3 c = textureLod(uSky, uv, 0.).rgb; c *= 1. + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .05; gl_FragColor = vec4(c, 1.); }',
      })),
    )
    dome.renderOrder = -10
    dome.frustumCulled = false
    this.scene.add(dome)
    return dome
  }

  private buildFloor() {
    const lights = Array.from({ length: S.MAX + 1 }, () => new THREE.Vector4(0, 0, 0, 0))
    const cols = Array.from({ length: S.MAX + 1 }, () => new THREE.Color())
    const u = { uFloorY: { value: FLOOR }, uAlpha: { value: 0 }, uRipple: { value: 0 }, uRippleA: { value: 0 }, uAcc: { value: this.colors.acc }, uN: { value: this.blocks.length + 2 }, uL: { value: lights }, uC: { value: cols } }
    this.blocks.forEach((b, i) => cols[i].copy(b.color))
    cols[this.blocks.length + 1].copy(this.colors.acc)
    const mesh = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(190, 190)), this.additive(S.floorVert, S.floorFrag, u))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(this.pts[this.pts.length - 1].x / 2, FLOOR, this.pts[this.pts.length - 1].z / 2)
    mesh.renderOrder = -5
    this.scene.add(mesh)
    return u
  }

  private buildLinks(count: number) {
    const base = this.keep(new THREE.CylinderGeometry(1, 1, 1, 6, 44, true))
    const geo = this.keep(new THREE.InstancedBufferGeometry())
    geo.index = base.index
    geo.setAttribute('position', base.attributes.position)
    const inst = new Float32Array(count * 3 * 2)
    for (let i = 0; i < count; i++) for (let s = 0; s < 3; s++) inst.set([i, s], (i * 3 + s) * 2)
    geo.setAttribute('aInst', new THREE.InstancedBufferAttribute(inst, 2))
    geo.instanceCount = count * 3
    const u = {
      uP: { value: Array.from({ length: S.MAX }, (_, i) => (this.pts[i] ?? this.pts[0]).clone()) },
      uDraw: { value: new Array<number>(S.MAX).fill(0) }, uTime: { value: 0 }, uRad: { value: 0.12 }, uPulse: { value: 0 },
      uLane: { value: [this.colors.crypto, this.colors.dev, this.colors.ai] },
    }
    const mesh = new THREE.Mesh(geo, this.keep(new THREE.ShaderMaterial({ vertexShader: S.linkVert, fragmentShader: S.linkFrag, uniforms: u, side: THREE.DoubleSide })))
    mesh.frustumCulled = false
    this.chain.add(mesh)
    return u
  }

  private buildStreams() {
    const per = this.opts.mobile ? 1500 : 3400
    const total = per * 3
    const names = ['aStream', 'aT0', 'aSp', 'aR', 'aPh', 'aTw', 'aSize'] as const
    const a = Object.fromEntries(names.map((n) => [n, new Float32Array(total)])) as Record<(typeof names)[number], Float32Array>
    for (let k = 0; k < total; k++) {
      a.aStream[k] = k % 3
      a.aT0[k] = Math.random()
      a.aSp[k] = 0.7 + Math.random() * 0.6
      a.aR[k] = Math.pow(Math.random(), 0.7)
      a.aPh[k] = Math.random() * Math.PI * 2
      a.aTw[k] = 2.5 + Math.random() * 5
      // mostly fine dust, one in five large enough to read as a digit
      a.aSize[k] = Math.random() < 0.2 ? 3 + Math.random() * 2.4 : 0.5 + Math.random() * 0.8
    }
    const geo = this.keep(new THREE.BufferGeometry())
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3))
    names.forEach((n) => geo.setAttribute(n, new THREE.BufferAttribute(a[n], 1)))

    const cv = document.createElement('canvas')
    cv.width = cv.height = 256
    const atlas = this.keep(new THREE.CanvasTexture(cv))
    atlas.flipY = false
    const paint = () => {
      const c = cv.getContext('2d')!
      c.fillStyle = '#000'
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#fff'
      c.font = '500 58px "IBM Plex Mono", ui-monospace, monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      ;[...'0123456789abcdef'].forEach((ch, i) => c.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34))
      atlas.needsUpdate = true
    }
    paint()
    void document.fonts.ready.then(() => { if (!this.dead) paint() })

    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const u = {
      uProg: { value: 0 }, uTime: { value: 0 }, uSpread: { value: 2.4 }, uAlpha: { value: 0 }, uPx: { value: 1 }, uTurb: { value: 1 }, uCalm: { value: 1 },
      uMouse: { value: this.hit }, uAtlas: { value: atlas }, uEnd: { value: this.pts[0].clone().add(new THREE.Vector3(-0.35, 0, 0)) },
      uA: { value: [v(-26, 15, -20), v(-34, 3, -4), v(-27, -0.4, 6)] },
      uB: { value: [v(-15, 11, -9), v(-18, 2.5, -8), v(-15, -0.9, 5)] },
      uCc: { value: [v(-4.5, 4.4, -2.6), v(-6, 0.6, -2.4), v(-5.5, -0.95, 0.9)] },
      uLane: { value: [this.colors.crypto, this.colors.dev, this.colors.ai] },
    }
    const pts = (this.points = new THREE.Points(geo, this.additive(S.streamVert, S.streamFrag, u)))
    pts.frustumCulled = false
    this.scene.add(pts)
    return u
  }

  private buildDust() {
    const n = this.opts.mobile ? 260 : 620
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.2) * 80, FLOOR + 1.5 + Math.pow(Math.random(), 1.4) * 26, -8 - Math.random() * 46], i * 3)
    const geo = this.keep(new THREE.BufferGeometry())
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pts = new THREE.Points(geo, this.keep(new THREE.PointsMaterial({ color: 0xb9b6ad, size: 0.03, transparent: true, opacity: 0.5, depthWrite: false })))
    this.scene.add(pts)
    return pts
  }

  private buildHolo(color: THREE.Color, shot: { width: number; height: number }): Holo {
    const group = new THREE.Group()
    const screen = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(1, 1, 24, 1)), this.keep(new THREE.ShaderMaterial({
      vertexShader: S.holoVert, fragmentShader: S.holoFrag, transparent: true, side: THREE.DoubleSide,
      uniforms: { uMap: { value: null }, uHas: { value: 0 }, uReveal: { value: 0 }, uTime: { value: 0 }, uAspect: { value: shot.width / shot.height }, uTint: { value: color.clone() }, uBend: { value: 0.12 } },
    })))
    const cone = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(1, 1)), this.additive(S.beamVert, S.coneFrag, { uTint: { value: color.clone() }, uA: { value: 0 } }))
    screen.renderOrder = 5
    cone.renderOrder = 4
    group.add(screen, cone)
    group.visible = false
    this.scene.add(group)
    return { group, screen, cone, tex: null, asked: false, w: 1, h: 1 }
  }

  /** Screenshots are fetched one or two blocks ahead of the visitor, never all at once. */
  private loadShot(i: number) {
    const holo = this.holos[i]
    const shot = this.projects[i - 1]?.shot
    if (!holo || !shot || holo.asked) return
    holo.asked = true
    new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' }).load(shot.src, (bmp) => {
      if (this.dead) return bmp.close()
      const tex = this.keep(new THREE.Texture(bmp))
      tex.flipY = false
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      tex.needsUpdate = true
      this.renderer.initTexture(tex)
      holo.tex = tex
      holo.screen.material.uniforms.uMap.value = tex
      holo.screen.material.uniforms.uHas.value = 1
    }, undefined, () => { /* the block still opens, only without its picture */ })
  }

  private buildPost() {
    this.composer?.dispose()
    this.bloomPass?.dispose()
    const L = LEVELS[this.level]
    const w = window.innerWidth, h = window.innerHeight
    // phones already have more pixels than the eye resolves; there the screen's own density is the cap
    const dpr = window.devicePixelRatio || 1
    this.renderer.setPixelRatio(dpr > 1.5 ? Math.min(dpr, L.scale) : L.scale)
    // points are stored in random order, so a shorter range thins every stream evenly
    this.points.geometry.setDrawRange(0, Math.floor(this.points.geometry.attributes.position.count * L.points))
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: L.samples }))
    // only the scene itself needs multisampling; the other buffer holds finished pictures (see step)
    this.composer.renderTarget1.samples = 0
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0, 0.5, 0.98)
    // judge brightness by the strongest channel: by luminance only the green blocks glowed and orange never did.
    // And stop invalid pixels here: blurred, a single NaN turns the whole picture black.
    this.bloomPass.materialHighPassFilter.fragmentShader = this.bloomPass.materialHighPassFilter.fragmentShader.replace('float v = luminance( texel.xyz );', 'float v = max( texel.r, max( texel.g, texel.b ) );\nif ( isnan( v ) || isinf( v ) || v > 64. ) { texel = vec4( 0. ); v = 0.; }')
    this.bloomPass.materialHighPassFilter.needsUpdate = true
    this.bloomPass.enabled = L.bloom > 0
    const size = this.bloomPass.setSize.bind(this.bloomPass)
    this.bloomPass.setSize = (bw, bh) => size((bw / L.scale) * L.bloom * 1.6, (bh / L.scale) * L.bloom * 1.6)
    this.composer.addPass(this.bloomPass)
    this.rgbPass = new ShaderPass(RGBShiftShader)
    this.composer.addPass(this.rgbPass)
    this.composer.addPass(new OutputPass())
    this.onResize()
  }

  private onResize = () => {
    const w = window.innerWidth, h = window.innerHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(this.renderer.getPixelRatio())
    this.composer.setSize(w, h)
    this.stream.uPx.value = this.renderer.getPixelRatio()
    this.layoutHolos()
  }

  private onPointer(e: PointerEvent) {
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
  }

  /** The GPU reset or dropped the context (driver crash, sleep, too many contexts): stop drawing. */
  private onContextLost(e: Event) {
    e.preventDefault()
    cancelAnimationFrame(this.raf)
    this.opts.onGiveUp?.('the GPU dropped the WebGL context')
  }

  /* ---------- framing ---------- */

  private get portrait() { return this.camera.aspect < 0.95 }

  /** Free width left of the project panel, as a fraction of the screen, and its centre in screen space. */
  private get region() {
    if (this.portrait) return { w: 1, nx: 0 }
    const W = window.innerWidth
    const pad = Math.max(20, W * 0.04)
    const left = (pad + 52) / W // the block-number rail
    const right = 1 - (480 + pad + 28) / W
    return { w: Math.max(0.36, right - left), nx: left + right - 1 }
  }

  private chainDistance() { return this.portrait ? 13.5 : 9 }

  private layoutHolos() {
    const d = this.chainDistance()
    const worldH = 2 * TAN * d
    const maxW = worldH * this.camera.aspect * this.region.w * (this.portrait ? 0.78 : 0.9)
    const maxH = this.portrait ? 2.5 : 2.75
    this.holos.forEach((hl, i) => {
      const s = this.projects[i - 1]?.shot
      if (!hl || !s) return
      const ar = s.width / s.height
      hl.h = Math.min(maxH, maxW / ar)
      hl.w = hl.h * ar
      hl.screen.scale.set(hl.w, hl.h, 1)
      hl.screen.position.set(0, 1.02 + hl.h / 2, 0)
      hl.cone.scale.set(hl.w, 1.02, 1)
      hl.cone.position.set(0, 0.51, -0.01)
    })
  }

  private shotHero(): Shot {
    return this.portrait
      ? { target: this.pts[0], d: 18, yaw: 52 * DEG, pitch: -8 * DEG, nx: -0.34, ny: 0.735 }
      : { target: this.pts[0], d: 8.4, yaw: 31 * DEG, pitch: -9 * DEG, nx: 0.17, ny: -0.02 }
  }

  private place(s: Shot, dt: number) {
    const c = this.cam
    const k = this.camReady ? dt : 100
    c.target.set(damp(c.target.x, s.target.x, 4.2, k), damp(c.target.y, s.target.y, 4.2, k), damp(c.target.z, s.target.z, 4.2, k))
    c.d = damp(c.d, s.d, 4, k)
    c.yaw = damp(c.yaw, s.yaw + this.pointerS.x * 0.05, 4, k)
    c.pitch = damp(c.pitch, s.pitch - this.pointerS.y * 0.03, 4, k)
    c.nx = damp(c.nx, s.nx, 4, k)
    c.ny = damp(c.ny, s.ny, 4, k)
    this.camReady = true
    this.camera.rotation.set(c.pitch, -c.yaw, 0, 'YXZ')
    const e = this.camera.matrixWorld.makeRotationFromEuler(this.camera.rotation).elements
    const rx = c.nx * TAN * this.camera.aspect * c.d
    const uy = c.ny * TAN * c.d
    this.camera.position.set(
      c.target.x - e[0] * rx - e[4] * uy + e[8] * c.d,
      c.target.y - e[1] * rx - e[5] * uy + e[9] * c.d,
      c.target.z - e[2] * rx - e[6] * uy + e[10] * c.d,
    )
    if (this.camera.position.y < FLOOR + 0.25) this.camera.position.y = FLOOR + 0.25
  }

  /* ---------- running ---------- */

  /** Compile every shader before the first frame, off the main thread where the browser can. */
  async ready() {
    await this.renderer.compileAsync(this.scene, this.camera)
  }

  start() {
    this.report()
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame(now: number) {
    this.raf = requestAnimationFrame(this.frame)
    const ms = now - this.last
    this.last = now
    if (!this.visible || bus.covered || document.hidden) {
      this.away = true
      return
    }
    this.govern(ms)
    this.timer.begin()
    this.step(Math.min(ms / 1000, 0.05))
    this.timer.end()
  }

  /**
   * Pick the sharpest step this GPU can hold. Where the browser exposes GPU timers the real cost of a frame is
   * known, so the scene can also move up when there is room; otherwise the time between frames has to do.
   * 30 sharp frames a second are preferred to 60 blurred ones. A device that is a slideshow even at the last step
   * gets the still picture of the same scene.
   */
  private govern(ms: number) {
    if (ms > 1200) return // the tab was hidden or the machine slept
    if (++this.seen < 30) return
    this.slow = this.slow ? this.slow * 0.95 + Math.min(ms, 250) * 0.05 : ms
    if (this.seen < 100) return
    const gpu = this.timer.ms
    const last = LEVELS.length - 1
    const tooSlow = this.level === last - 1 ? this.slow > 48 : this.slow > 36 || (gpu !== null && gpu > 30)
    if (tooSlow && this.level < last) {
      this.ceiling = Math.max(this.ceiling, this.level + 1)
      return this.setLevel(this.level + 1)
    }
    if (this.level === last && this.slow > 90) {
      cancelAnimationFrame(this.raf)
      return this.opts.onGiveUp?.('the scene ran too slowly on this GPU')
    }
    // room for the next step up: it costs up to twice as much, and must still fit in a 60 Hz frame
    if (gpu !== null && gpu < 7 && this.slow < 21 && this.level > this.ceiling) this.setLevel(this.level - 1)
  }

  /**
   * The sky and the floor are never pure black, so a picture that is means this GPU could not draw it (an invalid
   * value, or buffers it had no memory for). Looked at every two seconds: first drop to the plainest step, then
   * hand over to the still picture. A visitor must never be left with an empty screen.
   */
  private checkPicture() {
    if (this.state.alpha < 0.95 || ++this.sinceCheck < 100) return
    this.sinceCheck = 0
    const gl = this.renderer.getContext()
    const px = new Uint8Array(4)
    let sum = 0
    for (const [x, y] of [[0.5, 0.5], [0.25, 0.6], [0.75, 0.62], [0.4, 0.3], [0.7, 0.35], [0.6, 0.75]]) {
      gl.readPixels(Math.floor(gl.drawingBufferWidth * x), Math.floor(gl.drawingBufferHeight * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      sum += px[0] + px[1] + px[2]
    }
    if (sum > 0) return
    const last = LEVELS.length - 1
    if (this.level < last) {
      this.ceiling = last
      this.setLevel(last)
    } else {
      cancelAnimationFrame(this.raf)
      this.opts.onGiveUp?.('this GPU returned an empty picture')
    }
  }
  private sinceCheck = 0

  private setLevel(n: number) {
    this.level = n
    this.seen = 0
    this.slow = 0
    this.timer.reset()
    this.buildPost()
    this.report()
  }

  /** for the terminal's `gpu` command */
  private report() {
    const L = LEVELS[this.level]
    bus.gl = `full (${this.gpu}) · quality ${LEVELS.length - this.level}/${LEVELS.length}, ${Math.round(this.renderer.getPixelRatio() * window.innerWidth)} px wide${L.bloom ? '' : ', no glow'}`
  }

  step(dt: number) {
    this.time += dt
    const t = this.time
    const st = this.state
    // The camera may glide only between places the visitor scrolls through. The end of the chain and the chain itself
    // are never on screen together, and nothing is drawn while other sections cover the canvas; after such a jump,
    // cut to where the page is now instead of showing the old place first.
    const jumped = this.outroS > 0.001 && bus.outro === 0
    if (this.away || jumped) {
      this.away = false
      this.scrollS = bus.scroll
      this.focusS = bus.focus
      this.outroS = bus.outro
      this.camReady = false
    }
    this.scrollS = damp(this.scrollS, bus.scroll, 7, dt)
    this.focusS = damp(this.focusS, bus.focus, 5, dt)
    this.outroS = damp(this.outroS, bus.outro, 4, dt)
    this.velS = damp(this.velS, Math.min(1, Math.abs(bus.velocity) / 60), 5, dt)
    this.pointerS.x = damp(this.pointerS.x, this.pointer.x, 3.5, dt)
    this.pointerS.y = damp(this.pointerS.y, this.pointer.y, 3.5, dt)
    this.prog += dt * (st.flow + this.velS * 0.8) * 0.12

    this.moveCamera(dt)
    this.moveBlocks(dt, t)

    const s = this.stream
    s.uProg.value = this.prog
    s.uTime.value = t
    s.uSpread.value = st.spread
    s.uAlpha.value = st.alpha * (1 - smooth(this.outroS * 2))
    s.uTurb.value = 1 + this.velS * 2
    s.uCalm.value = this.portrait ? 0.2 : 1 - smooth(this.scrollS / 0.05)
    this.ray.setFromCamera(this.pointerS, this.camera)
    if (!this.ray.ray.intersectPlane(this.plane, this.hit)) this.hit.set(999, 999, 0)

    this.link.uTime.value = t
    this.link.uPulse.value = st.packets
    const f = this.floor
    f.uAlpha.value = st.alpha
    f.uRipple.value = st.ripple
    f.uRippleA.value = st.rippleA
    const atEnd = this.outroS > 0.02
    const foot = atEnd ? this.pts[this.pts.length - 1] : this.pts[0]
    this.pillar.position.set(foot.x, FLOOR, foot.z)
    this.pillar.material.uniforms.uA.value = st.pillar * (atEnd ? smooth(this.outroS) : 1 - smooth(this.scrollS / 0.06))
    this.pillar.rotation.y = Math.atan2(this.camera.position.x - foot.x, this.camera.position.z - foot.z)
    this.sky.position.copy(this.camera.position)
    this.dust.rotation.y = Math.sin(t * 0.02) * 0.05
    this.dust.position.y = Math.sin(t * 0.15) * 0.3

    this.renderer.toneMappingExposure = st.exposure
    this.bloomPass.strength = st.bloom + this.velS * 0.2
    const shift = this.velS * 0.0022
    this.rgbPass.enabled = shift > 0.0002
    this.rgbPass.uniforms['amount'].value = shift
    this.composer.readBuffer = this.composer.renderTarget2
    this.composer.writeBuffer = this.composer.renderTarget1
    this.composer.render(dt)
    this.checkPicture()
  }

  private goal: Shot = { target: new THREE.Vector3(), d: 1, yaw: 0, pitch: 0, nx: 0, ny: 0 }
  private moveCamera(dt: number) {
    const g = this.goal
    const H = this.shotHero()
    // hero, pulled in towards the genesis block while it is being mined
    const near = this.state.intro
    g.target.copy(H.target)
    g.d = H.d * (1 - near * 0.24)
    g.yaw = H.yaw - near * 14 * DEG
    g.pitch = H.pitch
    g.nx = H.nx
    g.ny = H.ny
    // along the chain: dwell on each block, glide between them
    const w = smooth(this.scrollS / 0.04)
    if (w > 0) {
      const last = this.blocks.length - 1
      const fo = Math.min(last, Math.max(0, this.focusS))
      const i = Math.min(last - 1, Math.floor(fo))
      const e = easeInOutCubic(fo - i)
      const P = this.tmp.copy(this.pts[i]).lerp(this.pts[i + 1], e)
      P.y += 1.0
      const swing = Math.sin(fo * Math.PI) * 5 * DEG
      const R = this.region
      g.target.lerp(P, w)
      g.d += (this.chainDistance() - g.d) * w
      g.yaw += (15 * DEG + swing - g.yaw) * w
      g.pitch += (-5 * DEG - g.pitch) * w
      g.nx += (R.nx - g.nx) * w
      g.ny += ((this.portrait ? 0.41 : -0.06) - g.ny) * w
    }
    // the end of the chain: look back along it from the frame of the block that does not exist yet
    if (this.outroS > 0.001) {
      const end = this.pts[this.pts.length - 1]
      const p = this.portrait
      const o: Shot = { target: end, d: (p ? 12 : 7.6) + (1 - this.outroS) * 5, yaw: -(p ? 122 : 146) * DEG, pitch: -10 * DEG, nx: p ? 0 : 0.36, ny: p ? 0.6 : 0.04 }
      g.target.copy(o.target); g.d = o.d; g.yaw = o.yaw; g.pitch = o.pitch; g.nx = o.nx; g.ny = o.ny
      if (this.cam.yaw > -1) this.camReady = false
    } else if (this.cam.yaw < -1) this.camReady = false
    this.place(g, dt)
    const view = this.outroS > 0.001 ? 'end' : this.scrollS > 0.02 ? 'chain' : 'hero'
    if (view !== this.view) this.renderer.domElement.dataset.view = this.view = view // read by the e2e tests
  }
  private view = ''
  private tmp = new THREE.Vector3()
  /** true while the canvas was hidden, so the next frame cuts instead of gliding */
  private away = false

  private moveBlocks(dt: number, t: number) {
    const active = bus.active >= 0 ? bus.active + 1 : -1
    if (bus.scroll > 0 || active > 0) {
      const a = Math.max(1, active)
      this.loadShot(a)
      this.loadShot(a + 1)
    }
    const L = this.floor.uL.value as THREE.Vector4[]
    const P = this.link.uP.value as THREE.Vector3[]
    const draw = this.link.uDraw.value as number[]
    let screenOn = 0
    this.blocks.forEach((b, i) => {
      const lit = (b.lit = damp(b.lit, i === active ? 1 : 0, i === active ? 5 : 8, dt))
      const g = b.group
      g.visible = b.scale > 0.01
      const hl = this.holos[i]
      // a project without a screenshot has no hologram to project: its block rises and grows into that space
      const solo = hl || i === 0 ? 0 : lit
      g.scale.setScalar(Math.max(0.001, b.scale * (1 + solo * 0.6)))
      g.position.y = b.base.y + Math.sin(t * 0.7 + i * 1.3) * 0.045 + solo * 0.85
      g.rotation.set(0.05 * Math.sin(t * 0.4 + i), -0.32 + i * 0.02 + lit * 0.72 + Math.sin(t * 0.3 + i) * 0.04 + (1 - b.scale) * 2.2, 0)
      const off = SIZE / 2 - 0.055 + lit * 0.26
      b.slabs.forEach(({ mesh, normal }, k) => {
        mesh.position.copy(normal).multiplyScalar(off + (k === 4 ? lit * 0.16 : 0))
        mesh.rotation.z = lit * (k % 2 ? -0.1 : 0.1)
      })
      const cu = b.core.material.uniforms
      cu.uTime.value = t + i * 7
      cu.uOpen.value = lit
      // seams stay just above 1: MSAA averages samples before tone mapping, so much brighter edges stay jagged
      cu.uI.value = b.on * ((i === 0 ? 1.3 : 1.12) + lit * 0.9) * (1 + Math.sin(t * 1.4 + i * 2) * 0.06)
      b.core.scale.setScalar((SIZE - 0.2) * (1 - lit * 0.4))
      b.core.rotation.set(lit * t * 0.5, lit * t * 0.7, 0)
      const front = b.slabs[0].mesh.material as THREE.MeshPhysicalMaterial
      front.emissiveIntensity = b.on * (0.86 + lit * 0.1)
      L[i].set(b.base.x, g.position.y, b.base.z, b.on * ((i === 0 ? 0.85 : 0.42) + lit * 0.75))
      P[i].copy(g.position)
      draw[i] = this.links[i].draw

      if (hl) {
        const u = hl.screen.material.uniforms
        const goal = i === active && hl.tex ? 1 : 0
        u.uReveal.value = goal ? Math.min(1, u.uReveal.value + dt * 1.25) : Math.max(0, u.uReveal.value - dt * 2.6)
        const r = u.uReveal.value as number
        hl.group.visible = r > 0
        if (r > 0) {
          u.uTime.value = t
          hl.group.position.set(b.base.x, g.position.y + 0.1, b.base.z)
          hl.group.rotation.set(0, -this.cam.yaw + 0.13 + this.pointerS.x * 0.1, 0)
          hl.cone.material.uniforms.uA.value = r * (0.85 + Math.sin(t * 9) * 0.05)
          if (r > screenOn) {
            screenOn = r
            L[this.blocks.length].set(b.base.x, 1.6, b.base.z, r * 0.35)
            ;(this.floor.uC.value as THREE.Color[])[this.blocks.length].copy(b.color)
          }
        }
      }
    })
    if (!screenOn) L[this.blocks.length].w = 0
    const n = this.blocks.length
    // the last link stops at the frame's face: that block has nothing in it yet
    P[n].copy(this.next.position).lerp(P[n - 1], 0.17)
    const born = this.links[n - 1].draw
    const beat = 0.5 + 0.5 * Math.sin(t * 1.8)
    this.next.rotation.set(0, -0.55 + Math.sin(t * 0.3) * 0.12, 0)
    this.next.children[1].rotation.set(t * 0.35, t * 0.5, 0)
    this.nextMat.opacity = born
    this.nextMat.color.copy(this.colors.acc).multiplyScalar(1 + beat * 0.45)
    L[n + 1].set(this.next.position.x, 0, this.next.position.z, born * (0.4 + beat * 0.35))
  }

  /** Paint a block's front face: number, name and hash, so the 3D carries real data. */
  drawLabel(rig: BlockRig, index: number, hash: string) {
    const c = rig.labelCanvas.getContext('2d')
    if (!c) return
    const col = `#${rig.color.getHexString()}`
    c.fillStyle = '#000'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = col
    c.font = '500 40px "IBM Plex Mono", ui-monospace, monospace'
    c.fillText(index === 0 ? 'GENESIS' : 'BLOCK', 50, 92)
    c.fillStyle = '#f4f2ea'
    c.font = '400 216px "Instrument Serif", Georgia, serif'
    c.fillText(`#${index}`, 40, 292)
    const title = index === 0 ? '' : this.projects[index - 1]?.title ?? ''
    let px = 66
    do { c.font = `400 ${px}px "Instrument Serif", Georgia, serif` } while (c.measureText(title).width > 416 && (px -= 2) > 20)
    c.fillText(title, 50, 376)
    c.fillStyle = '#a9a69d'
    c.font = '500 38px "IBM Plex Mono", ui-monospace, monospace'
    c.fillText(hash.slice(0, 18), 50, 458)
    rig.label.needsUpdate = true
  }

  /** Upload the label textures now, so the first frame that shows them does not pay for it. */
  uploadLabels() {
    this.blocks.forEach((b) => this.renderer.initTexture(b.label))
  }

  dispose() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('pointermove', this.onPointer)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.io.disconnect()
    this.trash.forEach((x) => x.dispose())
    this.composer.dispose()
    this.bloomPass.dispose()
    this.renderer.dispose()
  }
}
