import { getSurface } from './waveContact';
import * as THREE from 'three';
import gsap from 'gsap';
import { canvasWave } from './waveFallback';

// Source rectangle of the original Agento illustration, in image pixels.
const crop = { x:303, y:42, w:380, h:213 };
const columns = 190;
const rows = 24;

// Convert the original white matte to transparency once for both renderers.
function ribbonTexture(image) {
  // Three.js reads width and height when allocating mipmaps. Keep CSS sizing off the source.
  const source = document.createElement("canvas");
  source.width = image.naturalWidth;
  source.height = image.naturalHeight;
  const ctx = source.getContext('2d');
  ctx.drawImage(image,0,0);
  const pixels = ctx.getImageData(crop.x,crop.y,crop.w,crop.h);
  const data = pixels.data;
  for (let i=0;i<data.length;i+=4) {
    const x = (i/4)%crop.w, y = Math.floor(i/4/crop.w);
    const rgb = [data[i],data[i+1],data[i+2]];
    const min = Math.min(...rgb);
    const chroma = Math.max(...rgb)-min;
    const right = x>197;
    const foot = right ? 291 : 102;
    const edge = Math.abs(x-THREE.MathUtils.lerp(197,foot,(y-23)/158));
    const glass = (1-THREE.MathUtils.smoothstep(edge,15,19))
      * THREE.MathUtils.smoothstep(y,21,34)
      * (1-THREE.MathUtils.smoothstep(y,169,183));
    const color = THREE.MathUtils.smoothstep(chroma,7,105);
    const blue = THREE.MathUtils.smoothstep(y,32,170);
    const tint = right ? [18+125*blue,236-180*blue,255] : [12,238-119*blue,255];

    // Recover saturated color before compositing. The white paper in pale
    // pixels otherwise shows through as silver on the navy background.
    for (let c=0;c<3;c++) {
      const pure = (rgb[c]-min)/Math.max(1,chroma);
      const ribbon = 255*(.10+.90*pure);
      const shade = tint[c]+(255-tint[c])*(.12+.36*color);
      data[i+c] = THREE.MathUtils.lerp(ribbon,shade,glass*(1-.65*color));
    }
    // Keep only the pure Agento "A" arms (+ subtle inner bridge) — remove the outer baked raster wave
    // so the unified 3D woven ribbon floor in transitionScene.js is the single wave in the Hero.
    const armLeftX = THREE.MathUtils.lerp(197, 102, (y - 23) / 158);
    const armRightX = THREE.MathUtils.lerp(197, 291, (y - 23) / 158);
    const insideLegs = THREE.MathUtils.smoothstep(x, armLeftX - 4, armLeftX + 10)
      * (1 - THREE.MathUtils.smoothstep(x, armRightX - 10, armRightX + 4));
    const archY = 122 + 0.0028 * (x - 197) * (x - 197);
    const archBand = insideLegs * (1 - THREE.MathUtils.smoothstep(Math.abs(y - archY), 10, 26)) * color * 0.72;

    let alpha = Math.max(glass * (.78 + .22 * color), archBand);
    if (y > 194) alpha *= 1 - THREE.MathUtils.smoothstep(y, 194, 204);
    // Finish each arm underneath the detachable nodes. Project onto the
    // finite segment so the exposed tip and feet have rounded ends.
    const nodeDistance = Math.min(Math.hypot(x-foot,y-181),Math.hypot(x-197,y-23));
    if (nodeDistance < 25) {
      const dx = foot-197;
      const t = THREE.MathUtils.clamp(((x-197)*dx+(y-23)*158)/(dx*dx+158*158),0,1);
      const edgeDistance = Math.hypot(x-197-dx*t,y-23-158*t);
      const cap = 1-THREE.MathUtils.smoothstep(edgeDistance,15,16.5);
      const blend = THREE.MathUtils.smoothstep(nodeDistance,18,25);
      const end = right ? [148,75,255] : [36,138,255];
      for (let c=0;c<3;c++) {
        const pigment = THREE.MathUtils.lerp([64,232,239][c],end[c],t);
        data[i+c] = THREE.MathUtils.lerp(pigment,data[i+c],blend);
      }
      alpha = THREE.MathUtils.lerp(cap*.91,alpha,blend);
    }
    data[i+3] = 255*alpha;
  }
  ctx.clearRect(0,0,source.width,source.height);
  ctx.putImageData(pixels,crop.x,crop.y);
  return source;
}

function webglWave(canvas,context,source) {
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(crop.w/source.width,crop.h/source.height);
  texture.offset.set(crop.x/source.width,1-(crop.y+crop.h)/source.height);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z = 2;
  const geometry = new THREE.PlaneGeometry(2,2,columns,rows);
  const material = new THREE.MeshBasicMaterial({map:texture,transparent:true});
  scene.add(new THREE.Mesh(geometry,material));
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  return {
    resize(w,h,axis) {
      for (let i=0;i<position.count;i++) position.setX(i,axis[i%(columns+1)]);
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.setSize(w,h,false);
    },
    draw(offsets) {
      // Keep the nodes and their shadows fixed while moving the textile between them.
      for (let j=0;j<position.count;j++) {
        const y = 2*uv.getY(j)-1;
        const weight = THREE.MathUtils.smoothstep(1-Math.abs(y),.26,.88);
        position.setY(j,y+weight*offsets[j%(columns+1)]);
      }
      position.needsUpdate = true;
      renderer.render(scene,camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    }
  };
}

export function mountWave(host, motion, image) {
  const canvas = host.querySelector('canvas');
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  const source = ribbonTexture(image);
  const wave = context ? webglWave(canvas,context,source) : canvasWave(canvas,source,crop);
  const surface = getSurface(host);
  const events = new AbortController();
  const axis = new Float32Array(columns+1);
  const offsets = new Float32Array(columns+1);
  const pointer = new THREE.Vector2();
  const target = pointer.clone();
  let wake = 0;
  let strength = 0, active = false, visible = false, time = 0, drag = null;
  function draw(dt=0) {
    for (let i=0;i<=columns;i++) {
      const x = axis[i];
      const dx = x-pointer.x;
      const drift = .042*Math.sin(6*x-1.45*time)+.022*Math.sin(10*x+time);
      // Follow the cursor even on horizontal passes, leaving a brief traveling ripple.
      const focus = Math.exp(-10*dx*dx);
      const lift = .12 + .26*pointer.y;
      const ripple = .08*wake*Math.cos(14*dx-time*5);
      const pull = strength*focus*(lift + ripple + .035*Math.sin(9*dx-time*3));
      offsets[i] = motion.matches ? 0 : THREE.MathUtils.clamp(drift+pull,-.31,.33);
    }
    if (surface.p < .19 || motion.matches) wave.draw(offsets);
    surface.time = time;
    host.classList.add('is-ready');
  }
  function resize() {
    // Preserve the original 224px central logo. Spread only the free ends
    // of the ribbon, with a continuous slope where each end meets the logo.
    const w = canvas.clientWidth;
    const scale = host.clientWidth/crop.w;
    for (let i=0;i<=columns;i++) {
      const dx = i*crop.w/columns-197;
      const span = dx<0 ? 197 : crop.w-197;
      const u = Math.max(0,(Math.abs(dx)-112)/(span-112));
      axis[i] = (dx*scale+Math.sign(dx)*(w/2-span*scale)*u*u)*2/w;
    }
    wave.resize(w,host.clientHeight,axis);
    draw();
  }
  function tick(_,ms) {
    const dt = Math.min(ms/1000,.08);
    time += dt;
    wake *= Math.exp(-dt*3);
    pointer.lerp(target,1-Math.exp(-dt*15));
    strength = THREE.MathUtils.damp(strength,active?1:0,active?10:4,dt);
    draw(dt);
  }
  function sync() {
    gsap.ticker.remove(tick);
    if (motion.matches) {
      strength = 0;
      active = false;
      draw();
    } else if (visible && !document.hidden) gsap.ticker.add(tick);
  }
  function interact(e) {
    if (motion.matches || !e.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    wake = 1;
    target.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
    target.clampScalar(-.92,.92);
    active = true;
    if (e.type === 'pointerdown') {
      drag = e.pointerId;
      host.setPointerCapture(drag);
      pointer.copy(target);
      strength = Math.max(.35,strength);
    }
  }
  function release(e) {
    if (e.pointerId !== drag && drag !== null) return;
    drag = null;
    active = false;
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  const options = {passive:true,signal:events.signal};
  for (const type of ['pointerenter','pointermove','pointerdown']) host.addEventListener(type,interact,options);
  for (const type of ['pointerup','pointerleave','pointercancel','lostpointercapture']) host.addEventListener(type,release,options);
  document.addEventListener('visibilitychange',sync,options);
  motion.addEventListener('change',sync,options);
  size.observe(host);
  size.observe(canvas);
  size.observe(host.parentElement);
  observer.observe(host.parentElement);
  return () => {
    events.abort();
    observer.disconnect();
    size.disconnect();
    gsap.ticker.remove(tick);
    wave.dispose?.();
    host.classList.remove('is-ready');
  };
}
