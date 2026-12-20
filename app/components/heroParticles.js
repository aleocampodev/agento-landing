import * as THREE from 'three';
import { getSurface } from './waveContact';

// Seed Ark style low ground-plane 3D woven silk-ribbon field (100vw):
// stretches across the bottom floor/horizon of the Hero beneath the tall pure Agento "A",
// catches the dropping/bouncing cyan orb on scroll, and expands smoothly into Servicios.
export function heroParticles(canvas, ribbon, signal) {
  const hero = canvas.parentElement;
  const surface = getSurface(ribbon);
  const target = { x: 0.5, y: 0.78 };
  const pointer = { x: 0.5, y: 0.78 };
  let active = false;
  let force = 0;
  let pulseAge = 2.0;
  const pulsePos = { x: 0.5, y: 0.78 };

  function move(e) {
    if (!e.isPrimary) return;
    const bounds = hero.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    target.x = THREE.MathUtils.clamp((e.clientX - bounds.left) / bounds.width, 0, 1);
    target.y = THREE.MathUtils.clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
    if (!active) Object.assign(pointer, target);
    active = true;
    if (e.type === 'pointerdown') {
      pulsePos.x = target.x;
      pulsePos.y = target.y;
      pulseAge = 0;
    }
  }

  const options = { signal, passive: true };
  for (const area of [hero, document.querySelector('.mast-wrap')]) {
    if (!area) continue;
    for (const type of ['pointermove', 'pointerdown']) area.addEventListener(type, move, options);
    for (const type of ['pointerleave', 'pointercancel', 'pointerup']) {
      area.addEventListener(type, () => { active = false; }, options);
    }
  }

  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    || canvas.getContext('webgl', { alpha: true, antialias: true });

  if (!context) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    function resize2d() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(w * ratio));
      canvas.height = Math.max(2, Math.round(h * ratio));
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function draw2d(time, _dt, _offsets, staticFrame) {
      if (!ctx || !w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const t = staticFrame ? 0 : time;
      const p = surface.p || 0;
      const fade = Math.max(0, 1 - Math.max(0, (p - 0.45) / 0.45));
      if (fade <= 0.01) return;
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, `rgba(0, 240, 232, ${0.34 * fade})`);
      grad.addColorStop(0.5, `rgba(22, 119, 255, ${0.34 * fade})`);
      grad.addColorStop(1, `rgba(150, 72, 255, ${0.34 * fade})`);
      ctx.strokeStyle = grad;
      for (let r = 0; r < 18; r++) {
        const k = r / 17;
        const yBase = h * (0.72 + k * 0.27);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const u = x / w;
          const y = yBase + Math.sin(u * 5.2 - t * 0.8 + k * 2.4) * (10 + k * 14);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    return { resize: resize2d, draw: draw2d, dispose() {} };
  }

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  // Low perspective camera creating a wide Seed Ark ground-plane horizon field at the bottom
  camera.position.set(0, 1.55, 7.6);
  camera.lookAt(0, -1.65, -2.0);

  const isMobile = window.innerWidth <= 900;
  const segX = isMobile ? 110 : 200;
  const segY = isMobile ? 24 : 44;
  // Horizontal ground-plane field spanning 100vw with deep receding Z horizon
  const fieldGeo = new THREE.PlaneGeometry(28, 12, segX, segY);
  fieldGeo.rotateX(-Math.PI * 0.5);

  const sharedUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.5, 0.78) },
    uForce: { value: 0 },
    uPulsePos: { value: new THREE.Vector2(0.5, 0.78) },
    uPulseAge: { value: 2.0 },
  };

  const vertexShader = `
    uniform float uTime;
    uniform float uScroll;
    uniform float uLayer;
    uniform vec2 uPointer;
    uniform float uForce;
    uniform vec2 uPulsePos;
    uniform float uPulseAge;
    varying vec2 vUv;
    varying vec3 vWorld;
    varying float vCrest;

    void main() {
      vUv = uv;
      vec3 pos = position;
      float u = uv.x; // 0..1 across width
      float v = uv.y; // 0 = far horizon, 1 = near foreground bottom

      float t = uTime * 0.62 + uLayer * 1.1;
      float expand = smoothstep(0.06, 0.88, uScroll);

      // Gentle rolling field waves (Seed Ark landscape feel, low & wide)
      float w1 = sin(pos.x * 0.28 - t + pos.z * 0.36) * 0.44;
      float w2 = cos(pos.x * 0.56 + t * 0.72 + pos.z * 0.52) * 0.18;
      float w3 = sin(pos.z * 0.68 - t * 0.55 + pos.x * 0.18) * 0.16;
      float h = w1 + w2 + w3;

      // Pointer/touch organic wind-ripple across the wave field
      vec2 pUv = vec2(uPointer.x, clamp((uPointer.y - 0.48) / 0.52, 0.0, 1.0));
      float dPtr = length((uv - pUv) * vec2(1.6, 1.0));
      float ptrWave = uForce * exp(-dPtr * dPtr * 15.0) * (0.48 + 0.22 * cos(dPtr * 22.0 - uTime * 5.5));

      // Click/tap expanding wave ring
      vec2 cUv = vec2(uPulsePos.x, clamp((uPulsePos.y - 0.48) / 0.52, 0.0, 1.0));
      float dClick = length((uv - cUv) * vec2(1.6, 1.0));
      float ring = max(0.0, 1.0 - uPulseAge) * exp(-pow((dClick - uPulseAge * 0.65) * 13.0, 2.0)) * 0.42;

      // Floor stays wide 100vw, ripples on first impact (p ~ 0.18),
      // and hands off seamlessly into the full-width rolling silk hills.
      float impactP = clamp((uScroll - 0.14) / 0.14, 0.0, 1.0);
      float dCenter = length((uv - vec2(0.47, 0.28)) * vec2(1.5, 1.0));
      float floorImpact = sin(impactP * 3.14159) * exp(-pow((dCenter - impactP * 0.48) * 11.0, 2.0)) * 0.50;

      pos.z = pos.z - 1.2;

      // Ground plane stays low in the bottom third of the Hero (below A & headline)
      float floorY = -2.95 + uLayer * 0.18;
      pos.y = floorY + (h * (0.42 + 0.65 * v) + ptrWave + ring - floorImpact);

      vCrest = clamp((h + ptrWave + ring + floorImpact + 0.65) / 1.45, 0.0, 1.0);
      vec4 wp = modelMatrix * vec4(pos, 1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform float uScroll;
    uniform float uLayer;
    varying vec2 vUv;
    varying vec3 vWorld;
    varying float vCrest;

    void main() {
      vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      vec3 eye = normalize(cameraPosition - vWorld);
      float rim = pow(1.0 - abs(dot(eye, n)), 2.2);
      float gloss = pow(abs(dot(n, normalize(eye + vec3(-0.3, 0.85, 0.25)))), 8.0);

      // Deep navy -> royal cobalt -> indigo-violet woven silk strands (rich contrast on white canvas)
      float swash = sin(vUv.x * 6.5 - uTime * 0.55 + vUv.y * 3.0 + uLayer);
      float hue = clamp(vUv.x * 1.08 - 0.04 + 0.12 * swash + uLayer * 0.05, 0.0, 1.0);
      vec3 col = mix(vec3(0.03, 0.20, 0.44), vec3(0.04, 0.28, 0.72), smoothstep(0.06, 0.55, hue));
      col = mix(col, vec3(0.24, 0.12, 0.56), smoothstep(0.46, 0.90, hue));

      // Fine airy woven silk-strand lines along the ground field
      float thread = vUv.y * 62.0 + 0.42 * sin(10.0 * vUv.x - uTime * 0.65 + vUv.y * 5.0 + uLayer);
      float strands = (0.5 + 0.5 * cos(6.28318 * thread)) * (1.0 - smoothstep(0.28, 0.95, fwidth(thread)));
      float fineCross = (0.5 + 0.5 * cos(6.28318 * (vUv.x * 96.0 + 0.2 * sin(vUv.y * 8.0))))
        * (1.0 - smoothstep(0.32, 0.96, fwidth(vUv.x * 96.0)));
      float weave = mix(strands, strands * (0.68 + 0.32 * fineCross), 0.35);

      // Subtle cyan-teal crest highlight on dark navy folds
      float horizonGlow = exp(-18.0 * pow(vUv.y - 0.16, 2.0));
      float sheen = 0.20 * gloss + 0.36 * rim + 0.28 * weave + 0.28 * horizonGlow;
      col = mix(col, vec3(0.00, 0.64, 0.78), min(0.65, sheen * 0.48 + pow(vCrest, 2.2) * 0.32));

      // Clean horizon fade into white sky + gentle center dip under dark text for >= 7:1 contrast
      float edgeX = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x);
      float horizonFade = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
      float copyDip = 1.0 - 0.58 * (1.0 - smoothstep(0.14, 0.42, abs(vUv.x - 0.5))) * (1.0 - smoothstep(0.10, 0.68, vUv.y));
      float scrollFade = 1.0 - smoothstep(0.14, 0.28, uScroll);
      float layerWeight = uLayer == 0.0 ? 0.62 : 0.36;

      float alpha = (0.10 + 0.46 * weave + 0.28 * rim + 0.18 * gloss + 0.22 * horizonGlow)
        * edgeX * horizonFade * copyDip * scrollFade * layerWeight;

      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
    }
  `;

  const materials = [];
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...sharedUniforms, uLayer: { value: i } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(fieldGeo, mat);
    scene.add(mesh);
    materials.push(mat);
  }

  function resize() {
    const w = hero.clientWidth || window.innerWidth;
    const h = hero.clientHeight || window.innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function draw(time, dt, _offsets, staticFrame) {
    if (staticFrame) {
      force = 0;
      active = false;
      pulseAge = 2.0;
    } else {
      const follow = 1 - Math.exp(-Math.max(0.001, dt) * 10);
      pointer.x += (target.x - pointer.x) * follow;
      pointer.y += (target.y - pointer.y) * follow;
      force += (Number(active) - force) * follow;
      if (pulseAge < 1.2) pulseAge += dt * 1.15;
    }

    const p = surface.p || 0;
    const dolly = THREE.MathUtils.smoothstep(p, 0.05, 0.85);
    camera.position.set(0, THREE.MathUtils.lerp(1.55, 0.72, dolly), THREE.MathUtils.lerp(7.6, 4.4, dolly));
    camera.lookAt(0, THREE.MathUtils.lerp(-1.65, -0.85, dolly), -2.0);

    sharedUniforms.uTime.value = staticFrame ? 0 : time;
    sharedUniforms.uScroll.value = p;
    sharedUniforms.uPointer.value.set(pointer.x, pointer.y);
    sharedUniforms.uForce.value = force;
    sharedUniforms.uPulsePos.value.set(pulsePos.x, pulsePos.y);
    sharedUniforms.uPulseAge.value = pulseAge;
    renderer.render(scene, camera);
  }

  function dispose() {
    fieldGeo.dispose();
    for (const m of materials) m.dispose();
    renderer.dispose();
  }

  return { resize, draw, dispose };
}
