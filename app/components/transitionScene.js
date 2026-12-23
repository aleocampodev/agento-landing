import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ease, currentCenter } from './waveContact';

const vertexShader = `
  varying vec2 st;
  varying vec3 world;
  void main(){
    st = uv;
    world = position;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.);
  }`;

// A single woven mesh spans the opening frame through the handoff.
// Deep navy -> royal cobalt -> indigo-violet with crisp cyan crest highlights on pure white.
const silk = `
  varying vec2 st;
  varying vec3 world;
  uniform float phase, opacity, ratio, progress, impact, expand, flow;
  uniform vec3 heading, card;
  #ifdef PAGE_FLOW
    uniform vec2 limits;
  #endif
  uniform vec2 viewport;
  uniform vec3 copy;
  uniform vec3 ball, pointer;
  void main(){
    vec2 pixel = vec2(gl_FragCoord.x / ratio, viewport.y - gl_FragCoord.y / ratio);
    vec3 n = normalize(cross(dFdx(world), dFdy(world)));
    vec3 eye = normalize(cameraPosition - world);
    float rim = pow(1. - abs(dot(eye, n)), 2.1);
    float gloss = pow(abs(dot(n, normalize(eye + vec3(-.35, .85, .25)))), 8.);

    float u = st.x;
    float v = abs(2. * st.y - 1.);
    float swash = sin(u * 7.5 - phase + v * 2.8);
    float hue = clamp(u * 1.05 - 0.02 + 0.14 * v + 0.10 * swash, 0., 1.);

    #ifdef PAGE_FLOW
    hue = .54+.17*swash+.18*v;
    #endif
    // Harmonized deep navy -> royal cobalt -> indigo -> cyan crest palette
    vec3 tint = mix(vec3(.03, .16, .40), vec3(.05, .30, .78), smoothstep(.06, .52, hue));
    tint = mix(tint, vec3(.34, .18, .82), smoothstep(.46, .88, hue));

    // A soft field with tiny samples fixed to the moving surface. Fade out
    // subpixel patterns before they alias when the cloth turns edge-on.
    float floorMix = (1.-smoothstep(.266,.36,progress))*smoothstep(.50,.56,st.y);
    vec2 grid = vec2(u*clamp(viewport.x/5.,90.,270.),st.y*96.);
    grid.x += .32*sin(grid.y*3.14159+phase*.3);
    vec2 footprint = fwidth(grid);
    float dotSize = length(fract(grid)-.5);
    float grain = (1.-smoothstep(.045,.21,dotSize)) *
      (1.-smoothstep(.22,.52,max(footprint.x,footprint.y)));
    // Advect staggered particles in surface coordinates. Every row has
    // its own velocity. Use derivatives to soften dots at grazing angles.
    vec2 field = vec2(u*clamp(viewport.y*.21,112.,230.),st.y*clamp(viewport.x*.08,52.,112.));
    vec2 size = max(fwidth(field),vec2(.001));
    float lane = floor(field.y);
    float seed = fract(sin(lane*17.31)*4321.7);
    field.x -= flow*clamp(viewport.y*.21,112.,230.)*(.68+.34*seed+.25*(1.-v));
    field.x += seed*8.;
    float id = fract(sin(dot(floor(field),vec2(41.7,73.1)))*1783.);
    float scatter = fract(id*37.83);
    vec2 local = fract(field)-.5-vec2(id-.5,mix(scatter,seed,expand)-.5)*mix(.76,.43,expand);
    float radius = (.52+.82*id)*ratio;
    #ifdef PAGE_FLOW
      // Vary spacing along each strand and stretch the flecks along the current.
      local.x += (scatter-.5)*.29;
      local.y = fract(field.y)-.5-(scatter-.5)*.73;
      local.x *= .38+.32*scatter;
      radius *= .64;
    #endif
    float dotMask = 1.-smoothstep(max(0.,radius-.6),radius+.65,length(local/size));
    dotMask *= 1.-smoothstep(.31,.68,max(size.x,size.y));
    float crest = exp(-v*v*69.);
    float fold = exp(-26.*pow(abs(v-.38-.21*swash),2.));
    float sheen = .18*gloss+.19*rim+.32*crest+.36*fold;
    vec3 color = mix(tint,vec3(.04,.77,.86),min(.76,sheen));
    float focus = pointer.y*exp(-42.*pow(abs(1.24*u-.12-pointer.x),2.));
    float horizon = (1.-expand)*(1.-smoothstep(.08,.35,progress));
    float stream = dotMask*(expand+horizon*(.32+.20*smoothstep(480.,1000.,viewport.x)+.30*focus))*(.46+.54*id);
    color = mix(color,mix(vec3(.01,.39,.79),vec3(.39,.15,.84),v),stream);
    // Soft contact shadow directly under the bouncing sphere on the hill surface
    float dist = length((pixel - ball.xy) / vec2(ball.z * 1.35, ball.z * .95));
    float contactShadow = exp(-dist * dist * 1.35) * (0.28 + 0.45 * impact);
    color *= 1. - .42 * contactShadow;

    // Preserve the contact patch as the field recedes into the white page.
    float edgeV = 1. - smoothstep(.14, 1., v);
    #ifdef PAGE_FLOW
    float edgeX = smoothstep(0.,125.,pixel.y-limits.x)*(1.-smoothstep(limits.y-52.,limits.y,pixel.y));
    #else
    float edgeX = smoothstep(0., .16, st.x) * (1. - smoothstep(.91, 1., st.x));
    #endif
    float contact = exp(-dist*dist*.14)*smoothstep(.055,.095,progress);
    float alpha = (.054+.052*gloss+.062*rim+.084*fold+.15*crest+.17*grain
      +contact*(.14+.12*impact))*edgeV*edgeX;

    // Let the moving points carry the color instead of a flat veil.
    alpha *= 1.-.58*expand;
    alpha += horizon*(.058*crest+.034*fold+.064*focus)*edgeV*edgeX;
    alpha += (.62*stream+.045*expand*crest+.10*contact*expand)*edgeV*edgeX;

    #ifdef PAGE_FLOW
    alpha = (.038*gloss+.072*crest+.048*fold+.82*stream)*edgeV*edgeX;
    alpha *= mix(.55,1.,smoothstep(390.,900.,viewport.x));
    color = mix(vec3(.05,.32,.95),vec3(.01,.74,.91),.54*crest+.26*fold+.15*swash);
    #else
    // Feather the cloth away from the logo and the measured copy rectangles.
    float below = smoothstep(copy.x-128.,copy.x-10.,pixel.y);
    float center = 1.-smoothstep(.17,.39,abs(pixel.x/viewport.x-.5));
    float mark = (1.-smoothstep(.0,.096,progress))*center*(1.-below);
    alpha *= 1.-.89*mark;
    float text = smoothstep(copy.x-65.,copy.x+6.,pixel.y)
      * (1.-smoothstep(copy.y,copy.y+58.,pixel.y));
    float distanceX = abs(pixel.x-.5*viewport.x);
    float around = smoothstep(copy.z-.5*viewport.x-28.,copy.z-.5*viewport.x+viewport.x*.105,distanceX);
    float floorShade = .50+.46*smoothstep(.12,.56,distanceX/viewport.x);
    // Keep the moving field visible across the headline with a lighter tint.
    alpha *= mix(1.-text*(1.-around)*(1.-.43*expand),floorShade,floorMix);
    float service = smoothstep(heading.x-90.,heading.x-16.,pixel.y)
      * (1.-smoothstep(heading.y,heading.y+36.,pixel.y))
      * (1.-smoothstep(heading.z,heading.z+min(88.,viewport.x*.10),pixel.x));
    float cardCopy = smoothstep(card.x-32.,card.x+12.,pixel.y)
      * (1.-smoothstep(card.y-8.,card.y+12.,pixel.y))
      * (1.-smoothstep(card.z-18.,card.z+12.,pixel.x));
    alpha *= (1.-service)*(1.-cardCopy);
    float outside = 1.-smoothstep(card.x-80.,card.x+2.,pixel.y);
    alpha *= outside;
    // Thin illuminated tracks stay legible while the surrounding data field recedes.
    float tracks = pow(.5 + .5*cos(st.y*6.283185*7.), 14.);
    float trackAlpha = .20 * tracks * edgeV * edgeX * (1.-service) * (1.-cardCopy) * outside;
    alpha = alpha * .46 + trackAlpha * (.44 + .56*expand);
    color = mix(color, vec3(.04,.61,.85), tracks*.60);
    #endif


    gl_FragColor = vec4(color, clamp(alpha * opacity, 0., .70));
  }`;

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(7, 30, 48, 0.34)');
  g.addColorStop(0.48, 'rgba(7, 30, 48, 0.14)');
  g.addColorStop(1, 'rgba(7, 30, 48, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAoShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  g.addColorStop(0, 'rgba(4, 20, 26, 0.58)');
  g.addColorStop(0.38, 'rgba(4, 20, 26, 0.24)');
  g.addColorStop(0.74, 'rgba(4, 20, 26, 0.05)');
  g.addColorStop(1, 'rgba(4, 20, 26, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeClayBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 256);
  const d = img.data;
  // Fine tactile ceramic/clay mineral micro-grain (deterministic LCG noise)
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 114 + (seed % 28);
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

const mix = THREE.MathUtils.lerp;
const uniform = value => ({ value });

export function transitionScene(canvas) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .78;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const software = debug && /swiftshader|llvmpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const budget = software ? 480000 : 1800000;
  const columns = software ? 112 : 168;
  const rows = software ? 18 : 34;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  const environment = pmrem.fromScene(studio, 0.04);
  const envTex = environment.texture;
  studio.dispose();
  scene.environment = envTex;
  pmrem.dispose();

  // Studio 3-point lighting matching Clay photography on pure white canvas
  const hemi = new THREE.HemisphereLight(0xffffff, 0xdce4ee, 0.95);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfffcf7, 1.45);
  keyLight.position.set(-420, 680, 540);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xcfe8ff, 0.45);
  fillLight.position.set(380, -260, 320);
  scene.add(fillLight);

  const camera = new THREE.PerspectiveCamera(42, 1, 1, 10000);
  const shared = {
    viewport: uniform(new THREE.Vector2()),
    copy: uniform(new THREE.Vector3()),
    ball: uniform(new THREE.Vector3()),
    ratio: uniform(1),
    progress: uniform(0),
    flow: uniform(0),
    pointer: uniform(new THREE.Vector3()),
    heading: uniform(new THREE.Vector3()),
    card: uniform(new THREE.Vector3()),
  };

  const geometry = new THREE.PlaneGeometry(1, 1, columns, rows);
  geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, phase: uniform(0), opacity: uniform(0), impact: uniform(0), expand: uniform(0) },
    vertexShader,
    fragmentShader: silk,
    side: THREE.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthWrite: false,
  });
  const ribbon = new THREE.Mesh(geometry, material);
  ribbon.frustumCulled = false;
  scene.add(ribbon);

  // Soft diffused cast shadow + tight ambient occlusion contact shadow
  const shadowTex = makeShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.05), shadowMat);
  shadowPlane.renderOrder = 3;
  scene.add(shadowPlane);

  const aoShadowTex = makeAoShadowTexture();
  const aoShadowMat = new THREE.MeshBasicMaterial({
    map: aoShadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const aoShadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.58), aoShadowMat);
  aoShadowPlane.renderOrder = 4;
  scene.add(aoShadowPlane);

  // Per-card studio bounce light palette matching the 4 clay photographs
  const CARD_FILLS = [
    new THREE.Color('#8adbe2'), // Card 1: turquoise arch + travertine
    new THREE.Color('#8cb5f6'), // Card 2: matte royal-blue spiral cube
    new THREE.Color('#c8adf7'), // Card 3: purple soundwaves
    new THREE.Color('#78d4ae'), // Card 4: matte emerald stairs
  ];
  const WINDOW_LIGHT = new THREE.Color('#fff2de');
  const LED_WARM = new THREE.Color('#ffd38c');
  const DEFAULT_FILL = new THREE.Color('#cfe8ff');
  const DEFAULT_GROUND = new THREE.Color('#dce4ee');
  const WARM_GROUND = new THREE.Color('#e6dfd5');

  // Real matte porcelain 3D sphere (fine mineral clay grain, zero glossy plastic)
  const clayBumpTex = makeClayBumpTexture();
  const HERO_CYAN = new THREE.Color('#0097a4');
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: HERO_CYAN.clone(),
    roughness: 0.44,
    metalness: 0.0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.42,
    bumpMap: clayBumpTex,
    bumpScale: 0.008,
    envMapIntensity: 0.44,
    transparent: true,
    opacity: 1,
  });
  // Use the original studio sphere as a light probe. Sample only its inner
  // disc, keeping the photographed window reflection and floor bounce fixed.
  const archLight = new THREE.TextureLoader().load('/assets/img/arch-light-reference.jpg');
  const archMix = uniform(0);
  const matte = uniform(0);
  const socketDepth = uniform(0);
  const storyMix = uniform(0);
  const cyanClay = new THREE.Color(0x168b98);
  const planetCyan = new THREE.Color(0x45b5bd);
  const planetLight = new THREE.Color(0x83b4fa);
  sphereMat.onBeforeCompile = shader => {
    shader.uniforms.archLight = uniform(archLight);
    shader.uniforms.archMix = archMix;
    shader.uniforms.matte = matte;
    shader.uniforms.socketDepth = socketDepth;
    shader.uniforms.storyMix = storyMix;
    shader.vertexShader = 'varying vec2 ceramicUV;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n ceramicUV = position.xy;'
    );
    shader.fragmentShader = `
      varying vec2 ceramicUV;
      uniform sampler2D archLight;
      uniform float archMix;
      uniform float matte;
      uniform float socketDepth;
      uniform float storyMix;
    ` + shader.fragmentShader.replace('#include <colorspace_fragment>', `
      #include <colorspace_fragment>
      if (archMix > 0.) {
        vec3 studio = texture2D(archLight,(vec2(648.,317.)+ceramicUV*73.)/vec2(1200.,900.)).rgb;
        // Preserve the original porcelain's warm bounce and window reflection.
        float light = dot(studio,vec3(.32,.54,.14));
        vec3 glaze = mix(vec3(.025,.24,.28),vec3(.20,.76,.79),smoothstep(.47,.95,light));
        glaze += (studio-vec3(light))*.65 + mix(.32,.095,matte)*smoothstep(.922,.992,light);
        gl_FragColor.rgb = mix(gl_FragColor.rgb,glaze,archMix);
        // Ambient occlusion rises from the lower hemisphere at the ceramic rim.
        float occlusion = smoothstep(.0, .58, socketDepth-.38*(ceramicUV.y+1.));
        gl_FragColor.rgb *= mix(vec3(1.),vec3(.30,.42,.54),occlusion);
      }
      gl_FragColor.rgb = mix(gl_FragColor.rgb,vec3(0.,196./255.,212./255.),storyMix);
    `);
  };
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), sphereMat);
  sphere.renderOrder = 5;
  scene.add(sphere);

  let w, h, d;
  function ensureViewport() {
    // DOM contact points are CSS pixels. The canvas excludes the scrollbar.
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (w !== width || h !== height) {
      w = width;
      h = height;
      shared.viewport.value.set(w, h);
      shared.ratio.value = Math.min(devicePixelRatio, 1.65, Math.sqrt(budget / (w * h)));
      renderer.setPixelRatio(shared.ratio.value);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = d = h * 0.5 / Math.tan(camera.fov * Math.PI / 360);
      camera.updateProjectionMatrix();
    }
  }

  function paint(p, time, orb, right, copy, heading, card, image) {
    ensureViewport();
    storyMix.value = 0;
    socketDepth.value = 0;
    const studio = ease(p,.82,.92);
    matte.value = studio;
    archMix.value = archLight.image ? studio*.84 : 0;
    hemi.intensity = mix(.95,.55,studio);
    keyLight.color.set('#fffcf7').lerp(WINDOW_LIGHT,studio);
    keyLight.intensity = mix(1.45,2.03,studio);
    fillLight.color.copy(DEFAULT_FILL);
    fillLight.intensity = 0.45;
    hemi.groundColor.copy(DEFAULT_GROUND);
    keyLight.position.set(mix(-420,540,studio),680,mix(540,370,studio));
    canvas.style.clipPath = 'none';

    const { x, y, diameter, frame, tBall, opacity, squash, impact = 0, airborne = 0, surfaceY = y, expand = 0 } = orb;
    const r = diameter * 0.5;
    shared.ball.value.set(x, surfaceY, r);
    shared.copy.value.set(copy.top, copy.bottom, right);
    shared.progress.value = p;
    shared.pointer.value.set(orb.cursor,orb.response,orb.wake);
    // Keep flowing when the hero and its animation clock leave the viewport.
    shared.flow.value = performance.now()*.000072 + p*.57;
    shared.heading.value.set(heading.top,heading.bottom,heading.right);
    const stacked = w <= 900;
    shared.card.value.set(card.top,stacked ? image.top-12 : card.bottom,stacked ? image.right : image.left);

    const phase = time * 0.52 + p * 6.5;
    const depth = t => d * 0.055 * Math.sin(Math.PI * 3.6 * t - phase * 0.7);
    const ballDepth = depth(tBall);

    ribbon.visible = opacity > 0.002;
    material.uniforms.phase.value = phase;
    material.uniforms.opacity.value = opacity;
    material.uniforms.impact.value = impact;
    material.uniforms.expand.value = expand;

    // Open the inner half over the headline, keeping v=0 on the pearl.
    const sweep = ease(p,.30,.405)*(1-ease(p,.53,.67));
    const floor = 1-ease(p,.266,.36);
    const pos = geometry.attributes.position;
    if (ribbon.visible) {
      for (let k = 0; k <= columns; k++) {
        const t = k / columns;
        const { x: cx, y: cy, nx, ny, breadth } = frame(t);
        // Sculpted gentle hill roll (no tangled vertical corkscrew)
        const twist = 0.44 * Math.sin(7.2 * t - phase * 0.85) + 0.16 * Math.cos(12.5 * t + phase * 0.5);
        const z0 = depth(t);
        const reach = sweep*w*(.19+.06*Math.sin(t*8-phase));
        const drag = orb.wake*orb.response*Math.min(w*.052,72)*Math.exp(-24*(1.24*t-.12-orb.cursor)**2);
        for (let j = 0; j <= rows; j++) {
          const v = 2 * j / rows - 1;
          const angle = twist + v * 0.95;
          // Spread the lower half toward the camera like a fabric floor.
          const roll = breadth * v * (0.26 + 0.44 * Math.cos(angle));
          const swell = .095*Math.sin(7*t-phase+v*4) + .046*Math.cos(12*t+phase-v*2);
          const offset = v<0 ? mix(roll, (h-cy)*.75*v*(.58-.42*v+swell), floor)
            - reach*ease(-v,0,.92) : roll;
          const z = z0 - breadth * 0.52 * v * Math.sin(angle);
          const q = 1 - z / d;
          const px = cx + nx * offset;
          const dx = px - orb.cursor*w, dy = cy + ny*offset - orb.cursorY*h;
          const radius = Math.min(185,w*.29);
          const push = orb.fieldForce*Math.exp(-(dx*dx+dy*dy)/(radius*radius))
            * (dx*.58+radius*.16*Math.sin(dy/radius*4-time*3));
          pos.setXYZ(j * (columns + 1) + k, (px + push + drag*(1-v*v) - w * 0.5) * q, (h * 0.5 - cy - ny * offset) * q, z);
        }
      }
      pos.needsUpdate = true;
    }

    const blend = (orb.flightOpacity ?? 1) * (orb.reveal ?? 1);
    // Smoothly morph from Hero satin cyan into matte porcelain as it approaches Card 1
    const clayMorph = ease(p, .72, .96);
    sphereMat.color.copy(HERO_CYAN).lerp(cyanClay, studio);
    sphereMat.roughness = mix(0.44, 0.64, clayMorph);
    sphereMat.clearcoat = mix(0.14, 0.0, clayMorph);
    sphereMat.bumpScale = mix(0.008, 0.018, clayMorph);
    sphereMat.envMapIntensity = mix(0.44, 0.28, clayMorph);
    sphere.visible = shadowPlane.visible = aoShadowPlane.visible = blend > 0;
    const q = 1 - ballDepth / d;
    // Shear the local axes to compensate for the off-axis projection in the gutter.
    const sx = (x-w*.5)/d, sy = (h*.5-y)/d;
    sphere.position.set((x - w * 0.5) * q, (h * 0.5 - y - r * squash) * q, ballDepth);
    sphere.rotation.set(0,0,0);
    sphere.scale.setScalar(r * q);
    sphere.scale.x *= 1 + squash * 0.65;
    sphere.scale.y *= 1 - squash;
    sphere.updateMatrix();
    sphere.matrixAutoUpdate = false;
    sphere.matrix.elements[8] = -sx*r*q;
    sphere.matrix.elements[9] = -sy*r*q;
    sphereMat.opacity = blend;

    // Grounded contact shadow: hugs the hill crest during bounces, expands & softens when airborne
    const dockMix = ease(p, .952, .969);
    const groundY = mix(surfaceY + r * 0.08, image.top+image.height*263/360, dockMix);
    const airFactor = Math.min(1, airborne * 5.5);
    const shadowScale = r * q * (1.0 + airFactor * 0.65);
    shadowPlane.position.set((x - w * 0.5 + r * 0.14) * q, (h * 0.5 - groundY) * q, ballDepth - r * 0.3);
    shadowPlane.scale.setScalar(shadowScale);
    const groundOpacity = mix(0.85, 0.22, airFactor);
    shadowMat.opacity = blend * groundOpacity * ease(p, .055, .094) * (1-expand+dockMix);
    aoShadowPlane.position.set((x - w * 0.5) * q, (h * 0.5 - (y + r * 0.96)) * q, ballDepth - r * 0.2);
    aoShadowPlane.scale.setScalar(r * q * (1 + airFactor * 0.2));
    aoShadowMat.opacity = blend * dockMix * (1 - airFactor * 0.85) * 0.88;

    renderer.render(scene, camera);
    return blend;
  }

  // Continuous 3D PBR sphere rendering through all 4 Service cards with per-card studio lighting
  // and 2-layer AO + directional cast shadows matching the real clay photography.
  function paintServiceOrb(state) {
    ensureViewport();
    const {
      x, y, size, height = 0, squash = 0, opacity = 1,
      exit = 0, shadow = 1, cardIndex = 0, ledWarmth = 0, clip = 'none', rotation = 0, planetMix = 0,
    } = state;
    const r = Math.max(1, size * 0.5);
    socketDepth.value = state.socketDepth ?? 0;
    matte.value = cardIndex === 0 ? 1 : 0;
    storyMix.value = exit;
    ribbon.visible = false;
    const visible = opacity > 0.005;
    sphere.visible = visible;
    shadowPlane.visible = visible && shadow > 0.005;
    aoShadowPlane.visible = visible && shadow > 0.005;

    // Match the tactile cyan ceramic finish & warm window light of the studio photographs
    sphereMat.color.copy(cyanClay).lerp(HERO_CYAN,exit).lerp(planetCyan,planetMix);
    sphereMat.roughness = 0.72;
    sphereMat.clearcoat = 0.025;
    sphereMat.bumpScale = 0.006;
    sphereMat.envMapIntensity = 0.38;
    const idx = Math.max(0, Math.min(CARD_FILLS.length - 1, cardIndex));
    archMix.value = 0;
    fillLight.color.copy(CARD_FILLS[idx]).lerp(planetLight,planetMix);
    if (idx === 2 && ledWarmth > 0) fillLight.color.lerp(LED_WARM, ledWarmth);
    fillLight.intensity = 0.29 + ledWarmth * 0.36 + planetMix * .45;
    hemi.intensity = .74;
    hemi.groundColor.copy(WARM_GROUND);
    keyLight.color.set('#fff2de');
    keyLight.intensity = 1.25 + planetMix * .65;
    // Warm window sunlight comes from upper-right in the studio clay photos
    keyLight.position.set(540, 680, 370);

    const sx = (x - w * 0.5) / d;
    const sy = (h * 0.5 - y) / d;
    sphere.position.set(x - w * 0.5, h * 0.5 - y - r * squash, 0);
    sphere.rotation.set(0,0,rotation);
    sphere.scale.setScalar(r);
    sphere.scale.x *= 1 + squash * 0.62;
    sphere.scale.y *= 1 - squash;
    sphere.updateMatrix();
    sphere.matrixAutoUpdate = false;
    sphere.matrix.elements[8] = -sx * r;
    sphere.matrix.elements[9] = -sy * r;
    sphereMat.opacity = opacity;

    // 2-layer physical shadow grounded on the clay surface below the ball
    const airFactor = Math.min(1, Math.max(0, height / Math.max(1, size * 1.15)));
    const groundY = y + height + r * 0.94;
    // Layer 1: tight Ambient Occlusion contact spot (sharp when touching, vanishes in air)
    aoShadowPlane.position.set(x - w * 0.5 - r * 0.08, h * 0.5 - groundY, -r * 0.18);
    aoShadowPlane.scale.setScalar(r * (0.98 + airFactor * 0.25));
    if (idx===0) aoShadowPlane.scale.set(r*1.18,r*.64,1);
    aoShadowMat.opacity = opacity * shadow * Math.max(0, 1 - airFactor * 1.15) * 0.92;
    // Layer 2: soft directional cast shadow shifted down-left (opposite upper-right window sun)
    shadowPlane.position.set(
      x - w * 0.5 - r * 0.58 - Math.min(height * 0.42, r * 1.5),
      h * 0.5 - (groundY + r * 0.06 + Math.min(height * 0.05, r*.22)),
      -r * 0.28
    );
    shadowPlane.scale.set(r*(1.62+airFactor*.55), r*(.87+airFactor*.56), 1);
    shadowMat.opacity = opacity * shadow * mix(1.16, 0.32, airFactor);

    canvas.style.clipPath = clip || 'none';
    renderer.render(scene, camera);
  }

  return {
    paint,
    paintServiceOrb,
    context,
    dispose() {
      geometry.dispose();
      material.dispose();
      sphere.geometry.dispose();
      sphereMat.dispose();
      shadowPlane.geometry.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      aoShadowPlane.geometry.dispose();
      aoShadowMat.dispose();
      aoShadowTex.dispose();
      clayBumpTex.dispose();
      archLight.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}

// The same silk material, unrolled down the right margin. UVs are anchored
// to document height so scrolling never reseeds the moving particles.
export function pageCurrent(canvas) {
  const context = canvas.getContext('webgl2',{alpha:true,antialias:false});
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true});
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,1,3000);
  camera.position.z = 1200;
  const uniforms = {
    viewport:uniform(new THREE.Vector2()),limits:uniform(new THREE.Vector2()),
    ratio:uniform(1),phase:uniform(0),flow:uniform(0),opacity:uniform(1),
    progress:uniform(1),expand:uniform(1),impact:uniform(0),
    ball:uniform(new THREE.Vector3(-1000,0,1)),pointer:uniform(new THREE.Vector3())
  };
  const material = new THREE.ShaderMaterial({
    defines:{PAGE_FLOW:1},uniforms,vertexShader,fragmentShader:silk,
    side:THREE.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false
  });
  const rows=100, cols=32;
  const geometry = new THREE.PlaneGeometry(1,1,cols,rows);
  const {position,uv} = geometry.attributes;
  position.setUsage(THREE.DynamicDrawUsage);
  uv.setUsage(THREE.DynamicDrawUsage);
  const ribbon = new THREE.Mesh(geometry,material);
  ribbon.frustumCulled = false;
  scene.add(ribbon);
  function resize(w,h) {
    const ratio = Math.min(devicePixelRatio,1.8,Math.sqrt(1900000/(w*h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    uniforms.ratio.value=ratio;
    uniforms.viewport.value.set(w,h);
    Object.assign(camera,{left:0,right:w,top:h,bottom:0});
    camera.updateProjectionMatrix();
  }
  function draw(w,h,top,bottom,time,pointer,strength) {
    const width = Math.min(w*.68,1050);
    const radius = Math.min(210,w*.35);
    const period = Math.min(1500,860+w*.48);
    uniforms.limits.value.set(top,bottom);
    uniforms.phase.value = time*.72;
    uniforms.flow.value = time*.115;
    for(let j=0;j<=rows;j++){
      const y=h*j/rows;
      const u=(y-top)/h;
      const phase=(y-top)*Math.PI*2/period-time*.34;
      const center=currentCenter(w,phase);
      const twist=.83*Math.cos(phase*1.6-time*.23);
      for(let i=0;i<=cols;i++){
        const v=i/cols-.5;
        const x=center+width*v*(.84+.19*Math.cos(twist+v*3)+.12*Math.sin(phase*2+v*4));
        const dx=x-pointer.x,dy=y-pointer.y;
        const influence=strength*Math.exp(-(dx*dx+dy*dy)/(radius*radius));
        const shift=influence*(dx*.54+radius*.19*Math.sin(dy/radius*3-time*2));
        const k=j*(cols+1)+i;
        position.setXYZ(k,x+shift,h-y,width*.22*Math.sin(twist+v*3));
        uv.setXY(k,u,i/cols);
      }
    }
    position.needsUpdate=uv.needsUpdate=true;
    renderer.render(scene,camera);
  }
  return {resize,draw,dispose(){geometry.dispose();material.dispose();renderer.dispose();}};
}
