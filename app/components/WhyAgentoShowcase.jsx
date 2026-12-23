'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ease, getSurface } from './waveContact';

function makeGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(128, 128);
  let seed = 31;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = seed * 16807 % 2147483647;
    const value = 116 + seed % 24;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  return texture;
}

// Small physical objects represent the four connected services.
function serviceObject(kind) {
  const group = new THREE.Group();
  const add = (geometry, color, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
      color, roughness: .48, metalness: .015, clearcoat: .12,
      transparent: true, opacity: 0,
    }));
    mesh.position.set(x, y, z);
    mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  };
  const box = (width, height, depth, radius, color, x = 0, y = 0, z = 0) =>
    add(new RoundedBoxGeometry(width, height, depth, 3, radius), color, x, y, z);

  if (kind === 'web') {
    box(.55, .40, .12, .055, 0x2269dc);
    box(.43, .24, .035, .025, 0xe4f4ff, 0, -.035, .072);
    for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(.018, 10, 8), 0xd0efff, -.18 + i * .06, .133, .07);
    box(.15, .14, .025, .02, 0x75c9dc, -.105, -.035, .10);
    box(.18, .026, .025, .008, 0x2269dc, .095, .005, .1);
    box(.12, .026, .025, .008, 0x8aaeff, .065, -.068, .1);
  } else if (kind === 'cotizacion') {
    box(.39, .53, .12, .06, 0x235bc8);
    box(.27, .13, .035, .025, 0xd9f6f9, 0, .145, .073);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        box(.067, .06, .025, .012, row === 2 && col === 2 ? 0x14bac7 : 0xc9defa,
          (col - 1) * .096, .005 - row * .085, .078);
      }
    }
  } else if (kind === 'atencion') {
    box(.53, .37, .15, .10, 0x18a69c);
    const tail = add(new THREE.ConeGeometry(.095, .19, 3), 0x18a69c, -.15, -.20, 0);
    tail.rotation.z = Math.PI;
    for (let i = 0; i < 3; i++) {
      add(new THREE.SphereGeometry(.039, 12, 10), 0xe9ffff, (i - 1) * .13, 0, .085);
    }
  } else {
    box(.54, .075, .21, .025, 0x286f88, 0, -.205);
    [.18, .31, .44].forEach((height, i) => {
      box(.115, height, .13, .025, [0x64d1c2, 0x1aada8, 0x1789ae][i],
        (i - 1) * .16, -.168 + height / 2);
    });
  }
  return group;
}

export default function WhyAgentoShowcase() {
  const viewportRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    const opening = getSurface(viewport);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer;
    let scene;
    let camera;
    let sphere;
    let rings;
    let grain;
    let frame = 0;
    let visible = false;
    let previous = 0;
    let time = 0;

    function resize() {
      const width = Math.max(1, viewport.clientWidth);
      const height = Math.max(1, viewport.clientHeight);
      const diameter = Math.min(width * .5, height * .61);
      viewport.style.setProperty('--saturn-diameter', `${diameter}px`);
      if (!renderer) return;
      renderer.setSize(width, height, false);
      camera.left = -width / diameter;
      camera.right = width / diameter;
      camera.top = height / diameter;
      camera.bottom = -height / diameter;
      camera.updateProjectionMatrix();
    }

    function init() {
      if (renderer) return;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        return;
      }
      renderer.setClearColor(0xffffff, 0);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = .85;
      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-2, 2, 2, -2, .1, 100);
      camera.position.z = 8;

      scene.add(new THREE.HemisphereLight(0xf2ffff, 0x63939c, 1.25));
      const key = new THREE.DirectionalLight(0xffffff, 1.95);
      key.position.set(-2, 5, 4);
      scene.add(key);
      const pink = new THREE.DirectionalLight(0xd9b7ff, .48);
      pink.position.set(-5, 0, 2);
      scene.add(pink);
      const blue = new THREE.DirectionalLight(0x76d9f5, .95);
      blue.position.set(4, 1, 2);
      scene.add(blue);

      grain = makeGrain();
      sphere = new THREE.Mesh(
        new THREE.SphereGeometry(1, 64, 48),
        new THREE.MeshPhysicalMaterial({
          color: 0x45b5bd, roughness: .76, metalness: 0, clearcoat: .01,
          specularIntensity: .3, bumpMap: grain, bumpScale: .005, transparent: true, opacity: 1,
        })
      );
      scene.add(sphere);
      // Two fine orbital curves cross in projection. The objects travel along
      // their actual 3D paths, so the sphere naturally hides them behind it.
      const satellite = (kind, angle, speed) => ({ mesh: serviceObject(kind), angle, speed });
      rings = [
        {
          radius: 1.58, inclination: 1.19, tilt: .48,
          satellites: [
            satellite('web', 2.6, .28),
            satellite('atencion', -.55, .28),
          ],
        },
        {
          radius: 1.62, inclination: 1.16, tilt: -.45,
          satellites: [
            satellite('cotizacion', .3, -.25),
            satellite('metricas', 3.45, -.25),
          ],
        },
      ].map(orbit => {
        const group = new THREE.Group();
        const line = new THREE.Mesh(
          new THREE.TorusGeometry(orbit.radius, .0065, 6, 160),
          new THREE.MeshBasicMaterial({ color: 0x9cbdc9, transparent: true, opacity: 0, depthWrite: false })
        );
        group.add(line);
        for (const { mesh } of orbit.satellites) group.add(mesh);
        scene.add(group);
        return { ...orbit, group, line };
      });
      resize();
      viewport.dataset.ready = 'true';
    }

    function tick(now) {
      frame = 0;
      if (!visible || document.hidden) {
        previous = 0;
        return;
      }
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 0;
      previous = now;
      if (!reduced.matches) time += dt;
      const reveal = reduced.matches ? 1 : opening.unfold ?? 1;
      const sphereOpacity = ease(reveal, .68, .9);
      const ringOpacity = ease(reveal, .65, 1);
      viewport.style.setProperty('--saturn-core', String(sphereOpacity));
      viewport.style.setProperty('--saturn-rings', String(ringOpacity));
      if (renderer) {
        sphere.material.opacity = sphereOpacity;
        sphere.visible = sphereOpacity > 0;
        sphere.rotation.y = time * .08;
        rings.forEach((orbit, i) => {
          const spread = ease(reveal, .65 + i * .05, .94 + i * .04);
          orbit.group.visible = spread > 0;
          orbit.group.scale.setScalar(spread);
          orbit.line.material.opacity = .65 * spread;
          orbit.group.rotation.set(
            orbit.inclination + .06 * Math.sin(time * .24 + i),
            .08 * Math.sin(time * .20 + i),
            orbit.tilt + .035 * Math.sin(time * .3 + i),
            'ZYX'
          );
          for (const { mesh, angle, speed } of orbit.satellites) {
            const phase = angle + time * speed;
            mesh.position.set(orbit.radius * Math.cos(phase), orbit.radius * Math.sin(phase), 0);
            // Keep each symbol readable while it travels through depth.
            const facing = new THREE.Quaternion().setFromEuler(new THREE.Euler(
              .17 * Math.sin(phase), .42 * Math.sin(phase + .6), .13 * Math.cos(phase)
            ));
            mesh.quaternion.copy(orbit.group.quaternion).invert().multiply(facing);
            mesh.traverse(object => {
              if (object.isMesh) object.material.opacity = spread;
            });
          }
        });
        renderer.render(scene, camera);
      }
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      resize();
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(refresh);
    resizeObserver.observe(viewport);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) init();
      refresh();
    }, { rootMargin: '150px 0px' });
    observer.observe(viewport);
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', refresh);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      reduced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      if (renderer) {
        sphere.geometry.dispose();
        sphere.material.dispose();
        for (const orbit of rings) {
          orbit.group.traverse(object => {
            if (object.isMesh) {
              object.geometry.dispose();
              object.material.dispose();
            }
          });
        }
        grain.dispose();
        renderer.dispose();
      }
      delete viewport.dataset.ready;
    };
  }, []);

  return <div className="ag-why-white ag-saturn">
    <div className="shell ag-saturn-stage">
      <div className="ag-orbit-viewport ag-saturn-viewport" ref={viewportRef} aria-hidden="true">
        <div className="ag-saturn-shadow" />
        <div className="ag-saturn-fallback">
          <div className="ag-saturn-body" />
          <div className="ag-saturn-ring ag-saturn-ring-1" />
          <div className="ag-saturn-ring ag-saturn-ring-2" />
          <div className="ag-saturn-satellite ag-saturn-web" />
          <div className="ag-saturn-satellite ag-saturn-cotizador" />
          <div className="ag-saturn-satellite ag-saturn-chat" />
          <div className="ag-saturn-satellite ag-saturn-metrics" />
        </div>
        <canvas className="ag-saturn-canvas" ref={canvasRef} />
      </div>
      <header className="ag-saturn-message">
        <div className="ag-eyebrow">Por qué Agento</div>
        <h2 id="why-title">Tu negocio, con un equipo <em>que conecta todo.</em></h2>
      </header>
    </div>
  </div>;
}
