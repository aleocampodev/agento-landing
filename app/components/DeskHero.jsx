'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { resetDeskBall, stepDeskBall } from './deskBallPhysics';
import { seat } from './deskFlight';
import styles from './DeskHero.module.css';

const width = 1672;
const height = 941;
const physicsStep = 1 / 120;
const nodes = [
  { x: 630, y: 383, radius: 51, color: 0x006bee },
  { x: 991, y: 382, radius: 52, color: 0x8732ff },
  { ...seat, color: 0x45b5bd, apex: true },
];

function makeStudioEnvironment() {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x8e9299);
  const softboxes = [
    { position: [-4, 5, 6], size: [5, 4], color: [3.4, 3.3, 3.15] },
    { position: [5, 2, 4], size: [1.4, 5], color: [1.7, 1.8, 2] },
    { position: [0, -5, 0], size: [9, 9], color: [.65, .48, .32] },
  ];
  for (const { position, size, color } of softboxes) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), toneMapped: false, side: THREE.DoubleSide }));
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  return studio;
}

function makeShadowTexture() {
  const image = document.createElement('canvas');
  image.width = image.height = 128;
  const context = image.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(22, 17, 34, .75)');
  gradient.addColorStop(.36, 'rgba(22, 17, 34, .42)');
  gradient.addColorStop(1, 'rgba(22, 17, 34, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeSurfaceTexture() {
  const image = document.createElement('canvas');
  image.width = image.height = 128;
  const context = image.getContext('2d');
  const pixels = context.createImageData(128, 128);
  let seed = 1337;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = seed * 16807 % 2147483647;
    const value = 120 + seed % 17;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    pixels.data[i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(image);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

export function DeskScene() {
  const host = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const element = host.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setClearColor(0xffffff, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, width, height * 1.2, 0, 1, 2000);
    camera.position.z = 800;
    const studio = makeStudioEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const illumination = pmrem.fromScene(studio, 0.025);
    scene.environment = illumination.texture;
    scene.environmentIntensity = .85;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xbba389, .45));
    const key = new THREE.DirectionalLight(0xfff5e9, .8);
    key.position.set(-400, 950, 700);
    scene.add(key);
    const geometry = new THREE.SphereGeometry(1, 64, 48);
    const shadowGeometry = new THREE.PlaneGeometry(1, 1);
    const shadowTexture = makeShadowTexture();
    const surfaceTexture = makeSurfaceTexture();
    const spheres = nodes.map(node => {
      const material = new THREE.MeshPhysicalMaterial({
        color: node.color,
        roughness: .66,
        metalness: .015,
        clearcoat: .025,
        clearcoatRoughness: .72,
        bumpMap: surfaceTexture,
        bumpScale: .0025,
        ior: 1.49,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.setScalar(node.radius);
      mesh.renderOrder = 2;
      scene.add(mesh);
      const shadow = new THREE.Mesh(shadowGeometry, new THREE.MeshBasicMaterial({
        map: shadowTexture, transparent: true, depthWrite: false, toneMapped: false,
      }));
      shadow.position.z = -90;
      shadow.renderOrder = 1;
      scene.add(shadow);
      return { ...node, mesh, shadow };
    });
    let frame = 0;
    let previous = 0;
    let accumulator = 0;
    let active = true;
    function render(now) {
      frame = 0;
      accumulator += previous ? Math.min((now - previous) / 1000, .1) : 0;
      previous = now;
      while (accumulator >= physicsStep) {
        for (const ball of spheres) stepDeskBall(ball, physicsStep);
        accumulator -= physicsStep;
      }
      for (const ball of spheres) {
        ball.mesh.visible = ball.shadow.visible = !ball.apex || element.dataset.orbAway !== 'true';
        ball.mesh.position.set(ball.x + ball.offset, height - ball.position, 0);
        ball.mesh.rotation.z = ball.rotation;
        const lift = Math.max(0, ball.y - ball.position);
        const proximity = Math.exp(-lift / 100);
        // Project soft contact shadows onto the photographed seat/table.
        const contactY = ball.y + ball.radius * (ball.apex ? .67 : .89);
        ball.shadow.position.x = ball.x + ball.offset * .65 + 9 + lift * .09;
        ball.shadow.position.y = height - contactY;
        ball.shadow.scale.set(ball.radius * (2.1 + .95 * (1 - proximity)), ball.radius * (.54 + .78 * (1 - proximity)), 1);
        ball.shadow.material.opacity = .14 + .57 * proximity;
      }
      renderer.render(scene, camera);
      if (spheres.some(ball => !ball.sleeping) && active) frame = requestAnimationFrame(render);
      else previous = 0;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function resize() {
      renderer.setSize(element.clientWidth, element.clientHeight * 1.2, false);
      schedule();
    }
    function drop(initial = false) {
      previous = 0;
      accumulator = 0;
      spheres.forEach((ball, index) => resetDeskBall(ball, index, reduced.matches || (initial && !ball.apex)));
      schedule();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const departure = new MutationObserver(() => {
      // Update in the same paint as the travelling ball on the fixed canvas.
      if (frame) cancelAnimationFrame(frame);
      render(performance.now());
    });
    departure.observe(element, { attributes: true, attributeFilter: ['data-orb-away'] });
    resize();
    drop(true);
    element.dataset.ready = 'true';
    const replay = element.querySelector('button');
    const replayAnimation = () => drop();
    replay.addEventListener('click', replayAnimation);
    reduced.addEventListener('change', replayAnimation);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      departure.disconnect();
      replay.removeEventListener('click', replayAnimation);
      reduced.removeEventListener('change', replayAnimation);
      delete element.dataset.ready;
      for (const { mesh, shadow } of spheres) {
        mesh.material.dispose();
        shadow.material.dispose();
      }
      geometry.dispose();
      shadowGeometry.dispose();
      shadowTexture.dispose();
      surfaceTexture.dispose();
      illumination.dispose();
      pmrem.dispose();
      studio.traverse(object => {
        if (object.isMesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return <div ref={host} className={styles.scene} data-desk-scene="">
    <img className={styles.desk} src="/assets/img/hero-escritorio-completo.webp" alt="Escritorio de Agento con su isotipo, portátil, celular y libreta" width={width} height={height} fetchPriority="high" />
    {nodes.map(node => <span key={node.color} className={styles.fallbackBall} style={{ left: `${node.x / width * 100}%`, top: `${node.y / height * 100}%`, width: `${node.radius * 2 / width * 100}%`, '--ball-color': `#${node.color.toString(16).padStart(6, '0')}` }} />)}
    <canvas ref={canvas} className={styles.spheres} aria-hidden="true" />
    <button className={styles.replay} type="button" aria-label="Repetir la animación de las esferas" />
  </div>;
}
