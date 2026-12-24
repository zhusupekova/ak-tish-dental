import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Lang } from '../data/translations';

export type ToothViewPreset = 'angle' | 'front' | 'top';

interface ToothHeroCanvasProps {
  cleanProgress: number; // 0 = plaque visible, 1 = sparkling clean
  viewPreset?: ToothViewPreset;
  onInteractClean?: (delta: number) => void;
  lang?: Lang;
}

const _v3 = new THREE.Vector3();

function createToothGeometry(): {
  crownGeo: THREE.BufferGeometry;
  rootGroupGeo: THREE.BufferGeometry[];
} {
  const crownGeo = new THREE.SphereGeometry(1.12, 72, 56);
  const pos = crownGeo.attributes.position;
  const count = pos.count;

  for (let i = 0; i < count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / 1.12;
    const ny = y / 1.12;
    const nz = z / 1.12;

    const radialAngle = Math.atan2(nz, nx);
    const squareness = 1 + 0.14 * Math.cos(radialAngle * 4);
    x *= squareness;
    z *= squareness * 0.92;

    if (ny < 0) {
      const neckTaper = 1 - Math.pow(Math.min(1, -ny), 1.35) * 0.34;
      x *= neckTaper;
      z *= neckTaper;
      y *= 0.85;
    } else {
      const rHoriz = Math.sqrt(nx * nx + nz * nz);
      const cuspWave =
        Math.pow(Math.max(0, Math.sin(radialAngle * 2 + Math.PI * 0.5)), 2) *
          0.16 +
        0.18 * Math.exp(-Math.pow((rHoriz - 0.56) * 3.1, 2));
      const centralFossa = -0.22 * Math.exp(-rHoriz * rHoriz * 5.2);
      const occlusalBlend = Math.pow(ny, 1.8);
      y += (cuspWave + centralFossa) * occlusalBlend;

      const bulge = 1 + 0.06 * Math.sin(ny * Math.PI);
      x *= bulge;
      z *= bulge;
    }

    y += 0.025 * Math.sin(nx * 2.2) * Math.max(0, ny);
    pos.setXYZ(i, x, y + 0.48, z);
  }
  crownGeo.computeVertexNormals();

  const rootProfiles = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0.24, 0.55),
    new THREE.Vector2(0.36, 1.05),
    new THREE.Vector2(0.46, 1.48),
    new THREE.Vector2(0.01, 1.52),
  ];

  const rootGeoA = new THREE.LatheGeometry(rootProfiles, 32);
  rootGeoA.translate(-0.34, -1.55, 0.12);
  rootGeoA.rotateZ(-0.12);
  rootGeoA.rotateX(0.06);

  const rootGeoB = new THREE.LatheGeometry(rootProfiles, 32);
  rootGeoB.translate(0.35, -1.52, -0.06);
  rootGeoB.rotateZ(0.14);
  rootGeoB.rotateX(-0.05);

  const rootGeoC = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.09, 0.15),
      new THREE.Vector2(0.21, 0.6),
      new THREE.Vector2(0.33, 1.15),
      new THREE.Vector2(0.41, 1.45),
      new THREE.Vector2(0.01, 1.48),
    ],
    28
  );
  rootGeoC.translate(0.0, -1.48, -0.34);
  rootGeoC.rotateX(-0.14);

  return { crownGeo, rootGroupGeo: [rootGeoA, rootGeoB, rootGeoC] };
}

function createEnamelTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#f8faff');
    grad.addColorStop(1, '#eef1f8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(20, 35, 75, 0.025)';
    ctx.lineWidth = 1;
    for (let y = 0; y < size; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + Math.sin(y * 0.08) * 1.5);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export const ToothHeroCanvas: React.FC<ToothHeroCanvasProps> = ({
  cleanProgress,
  viewPreset = 'angle',
  onInteractClean,
  lang = 'ru',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cleanTargetRef = useRef(cleanProgress);
  const viewPresetRef = useRef<ToothViewPreset>(viewPreset);
  const onInteractCleanRef = useRef(onInteractClean);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    cleanTargetRef.current = THREE.MathUtils.clamp(cleanProgress, 0, 1);
  }, [cleanProgress]);

  useEffect(() => {
    viewPresetRef.current = viewPreset;
  }, [viewPreset]);

  useEffect(() => {
    onInteractCleanRef.current = onInteractClean;
  }, [onInteractClean]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const isSoftwareGl = (() => {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const width = container.clientWidth || 520;
      const height = container.clientHeight || 520;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 0.35, 8.2);
      camera.lookAt(0, 0.29, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      const hemiLight = new THREE.HemisphereLight(0xeef4ff, 0xc7d2e8, 0.85);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
      keyLight.position.set(4.5, 6, 5);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xd7e4ff, 0.85);
      fillLight.position.set(-5, 2, 4);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0x2347e8, 0.75);
      rimLight.position.set(0.5, -3.5, -4.5);
      scene.add(rimLight);

      const toothGroup = new THREE.Group();
      scene.add(toothGroup);

      const { crownGeo, rootGroupGeo } = createToothGeometry();
      const enamelTex = createEnamelTexture();
      enamelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const shaderUniforms = {
        uClean: { value: cleanTargetRef.current },
        uTime: { value: 0 },
      };

      const crownMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#fbfcff'),
        map: enamelTex,
        roughness: 0.14,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        ior: 1.56,
        sheen: 0.35,
        sheenColor: new THREE.Color('#e6ebff'),
      });

      crownMaterial.onBeforeCompile = (shader) => {
        shader.uniforms.uClean = shaderUniforms.uClean;
        shader.uniforms.uTime = shaderUniforms.uTime;

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
             varying vec3 vLocalPos;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vLocalPos = position;`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
             varying vec3 vLocalPos;
             uniform float uClean;
             uniform float uTime;
             float plaqueNoise(vec3 p) {
               float n = sin(p.x * 5.2 + 0.6) * cos(p.y * 4.5) * sin(p.z * 5.8 - 0.3);
               n += 0.5 * sin(p.x * 11.4 - p.z * 9.2 + 1.1);
               return n * 0.5 + 0.5;
             }`
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             float pNoise = plaqueNoise(vLocalPos);
             float neckZone = smoothstep(0.95, -0.35, vLocalPos.y);
             float plaqueMask = smoothstep(0.42, 0.72, pNoise * 0.68 + neckZone * 0.45);
             float wipeSweep = smoothstep(uClean - 0.18, uClean + 0.12, (vLocalPos.y + 0.65) * 0.55 + pNoise * 0.25);
             float activePlaque = plaqueMask * wipeSweep * (1.0 - smoothstep(0.88, 1.0, uClean));
             vec3 plaqueTint = vec3(0.85, 0.79, 0.62);
             diffuseColor.rgb = mix(diffuseColor.rgb, plaqueTint, activePlaque * 0.78);
             float waveBand = exp(-pow((uClean * 1.4 - (vLocalPos.y + 0.6) * 0.65) * 8.0, 2.0)) * (1.0 - uClean) * step(0.03, uClean);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.84, 1.0), waveBand * 0.35);`
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
             float pNoiseR = plaqueNoise(vLocalPos);
             float neckZoneR = smoothstep(0.95, -0.35, vLocalPos.y);
             float plaqueMaskR = smoothstep(0.42, 0.72, pNoiseR * 0.68 + neckZoneR * 0.45);
             float wipeSweepR = smoothstep(uClean - 0.18, uClean + 0.12, (vLocalPos.y + 0.65) * 0.55 + pNoiseR * 0.25);
             float activePlaqueR = plaqueMaskR * wipeSweepR * (1.0 - smoothstep(0.88, 1.0, uClean));
             roughnessFactor = mix(roughnessFactor, 0.72, activePlaqueR);`
          );
      };

      const crownMesh = new THREE.Mesh(crownGeo, crownMaterial);
      toothGroup.add(crownMesh);

      const rootMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#f1ecdf'),
        roughness: 0.42,
        metalness: 0.0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
      });

      rootGroupGeo.forEach((geo) => {
        const m = new THREE.Mesh(geo, rootMaterial);
        toothGroup.add(m);
      });

      const ringGeo = new THREE.TorusGeometry(1.72, 0.014, 16, 96);
      const ringMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2347e8'),
        emissive: new THREE.Color('#2347e8'),
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.6,
        transparent: true,
        opacity: 0.55,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI * 0.42;
      ringMesh.rotation.y = -0.25;
      ringMesh.position.y = 0.05;
      toothGroup.add(ringMesh);

      const particleCount = 28;
      const particleGeo = new THREE.SphereGeometry(0.032, 12, 12);
      const particleMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#bcd6fa'),
        emissive: new THREE.Color('#2347e8'),
        emissiveIntensity: 0.4,
        roughness: 0.1,
        metalness: 0.2,
      });
      const particles = new THREE.InstancedMesh(
        particleGeo,
        particleMat,
        particleCount
      );
      const particleSeeds = Array.from({ length: particleCount }, (_, idx) => ({
        angle: (idx / particleCount) * Math.PI * 2,
        radius: 1.45 + (idx % 4) * 0.22,
        yBase: -0.9 + ((idx * 7) % 18) * 0.12,
        speed: 0.35 + (idx % 5) * 0.08,
        scale: 0.55 + (idx % 3) * 0.35,
      }));
      const dummy = new THREE.Object3D();
      particles.frustumCulled = false;
      toothGroup.add(particles);

      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const sCtx = shadowCanvas.getContext('2d');
      if (sCtx) {
        const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
        grad.addColorStop(0, 'rgba(20, 28, 46, 0.20)');
        grad.addColorStop(0.55, 'rgba(35, 71, 232, 0.07)');
        grad.addColorStop(1, 'rgba(244, 247, 251, 0)');
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 256, 256);
      }
      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 3.6),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.78;
      scene.add(shadowPlane);

      let isDragging = false;
      let prevX = 0;
      let prevY = 0;
      let targetRotY = -0.32;
      let targetRotX = 0.14;
      let currentRotY = -0.32;
      let currentRotX = 0.14;
      let currentClean = cleanTargetRef.current;

      const handlePointerDown = (e: PointerEvent) => {
        isDragging = true;
        prevX = e.clientX;
        prevY = e.clientY;
        container.setPointerCapture?.(e.pointerId);
      };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

        if (isDragging) {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          targetRotY += dx * 0.011;
          targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.007, -0.5, 0.55);
          prevX = e.clientX;
          prevY = e.clientY;
          if (onInteractCleanRef.current) {
            onInteractCleanRef.current(
              Math.min(0.035, (Math.abs(dx) + Math.abs(dy)) * 0.0016)
            );
          }
        } else {
          targetRotX = 0.12 + ny * 0.12;
          if (!isSoftwareGl) {
            _v3.set(nx * 0.25, -ny * 0.2, 0);
          }
        }
      };

      const handlePointerUp = () => {
        isDragging = false;
      };

      const domEl = renderer.domElement;
      domEl.style.touchAction = 'pan-y';
      domEl.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 320;
        const h = container.clientHeight || 320;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObs = new ResizeObserver(handleResize);
      resizeObs.observe(container);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      let frameId = 0;
      let disposed = false;
      const clock = new THREE.Clock();

      function afterDraw(cb: () => void) {
        if (!renderer) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      let visible = false;
      const tick = () => {
        if (disposed || !renderer || !visible) return;
        const delta = Math.min(clock.getDelta(), 0.1);
        const elapsed = clock.getElapsedTime();

        if (!isDragging) {
          const preset = viewPresetRef.current;
          if (preset === 'top') {
            targetRotX = THREE.MathUtils.damp(targetRotX, 0.92, 5, delta);
            targetRotY += delta * 0.22;
          } else if (preset === 'front') {
            targetRotX = THREE.MathUtils.damp(targetRotX, 0.04, 5, delta);
            targetRotY = THREE.MathUtils.damp(targetRotY, 0.0, 5, delta);
          } else {
            targetRotX = THREE.MathUtils.damp(targetRotX, 0.16, 4, delta);
            targetRotY += delta * 0.28;
          }
        }

        currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 6, delta);
        currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 6, delta);
        currentClean = THREE.MathUtils.damp(
          currentClean,
          cleanTargetRef.current,
          5,
          delta
        );

        shaderUniforms.uClean.value = currentClean;
        shaderUniforms.uTime.value = elapsed;

        toothGroup.rotation.y = currentRotY;
        toothGroup.rotation.x = currentRotX;
        toothGroup.position.y = Math.sin(elapsed * 1.4) * 0.08 + 0.06;

        ringMesh.rotation.z = elapsed * 0.25;
        ringMat.opacity = 0.2 + currentClean * 0.5;

        for (let i = 0; i < particleCount; i++) {
          const s = particleSeeds[i];
          const angle = s.angle + elapsed * s.speed * (0.5 + currentClean * 0.6);
          const radius = s.radius + Math.sin(elapsed + i) * 0.06;
          const y = s.yBase + Math.sin(elapsed * 1.2 + i * 0.7) * 0.18;
          dummy.position.set(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
          );
          const sc = s.scale * (0.35 + currentClean * 0.85);
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          particles.setMatrixAt(i, dummy.matrix);
        }
        particles.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const observer = new IntersectionObserver(([entry]) => {
        if (disposed || entry.isIntersecting === visible) return;
        visible = entry.isIntersecting;
        if (visible) tick();
        else if (isSoftwareGl) clearTimeout(frameId);
        else cancelAnimationFrame(frameId);
      });
      observer.observe(container);

      return () => {
        observer.disconnect();
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObs.disconnect();
        domEl.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);

        crownGeo.dispose();
        rootGroupGeo.forEach((g) => g.dispose());
        ringGeo.dispose();
        particleGeo.dispose();
        shadowPlane.geometry.dispose();

        crownMaterial.dispose();
        rootMaterial.dispose();
        ringMat.dispose();
        particleMat.dispose();
        (shadowPlane.material as THREE.Material).dispose();
        enamelTex.dispose();
        shadowTex.dispose();
        envTex.dispose();
        renderer?.dispose();
        if (domEl.parentNode === container) {
          container.removeChild(domEl);
        }
      };
    } catch {
      setWebglFailed(true);
      renderer?.dispose();
    }
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8">
        <svg
          viewBox="0 0 220 240"
          className="w-44 h-48 text-[#2347e8]"
          aria-label="AK-TISH 3D"
        >
          <defs>
            <linearGradient id="toothGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="65%" stopColor="#eef2ff" />
              <stop offset="100%" stopColor="#dce5ff" />
            </linearGradient>
          </defs>
          <path
            d="M110 26 C72 26, 48 52, 48 92 C48 124, 64 146, 72 184 C77 206, 86 214, 94 212 C102 210, 105 166, 110 166 C115 166, 118 210, 126 212 C134 214, 143 206, 148 184 C156 146, 172 124, 172 92 C172 52, 148 26, 110 26 Z"
            fill="url(#toothGrad)"
            stroke="#2347e8"
            strokeWidth="3"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label={
        lang === 'kg'
          ? 'Тиштин интерактивдүү 3D модели — өңөрүн тазалоо үчүн айлантыңыз же жылдырыңыз'
          : 'Интерактивная 3D-модель зуба — крутите или листайте страницу для очистки налёта'
      }
    />
  );
};
