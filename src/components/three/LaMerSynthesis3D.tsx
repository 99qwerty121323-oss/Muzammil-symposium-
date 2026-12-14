import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  cancelScheduledFrame,
  createContactShadowMesh,
  createStudioScene,
  observeContainerVisibility,
  scheduleNextFrame,
} from '../../lib/threeHelpers';
import { evaluateLaMerState } from '../../lib/scienceMath';

interface LaMerSynthesis3DProps {
  progress: number; // 0..1
  polyphenolConc: number; // 10..150 mg GAE/g
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function LaMerSynthesis3D({ progress, polyphenolConc }: LaMerSynthesis3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ progress, polyphenolConc });
  const renderNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { progress, polyphenolConc };
    renderNowRef.current?.();
  }, [progress, polyphenolConc]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioScene(container, [0, 2.3, 6.4]);
    const { scene, camera, renderer, controls, isSoftwareGl } = ctx;
    scene.add(createContactShadowMesh(2.3, -1.9));

    // Borosilicate Beaker via LatheGeometry
    const profile = [
      new THREE.Vector2(0.0, -1.7),
      new THREE.Vector2(1.45, -1.7),
      new THREE.Vector2(1.52, -1.62),
      new THREE.Vector2(1.52, 1.35),
      new THREE.Vector2(1.66, 1.48),
      new THREE.Vector2(1.58, 1.48),
      new THREE.Vector2(1.45, 1.35),
      new THREE.Vector2(1.45, -1.62),
      new THREE.Vector2(0.0, -1.62),
    ];
    const beakerGeo = new THREE.LatheGeometry(profile, 36);
    const beakerMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.24,
      transmission: isSoftwareGl ? 0 : 0.72,
      depthWrite: false,
    });
    const beaker = new THREE.Mesh(beakerGeo, beakerMat);
    beaker.renderOrder = 3;
    scene.add(beaker);

    // Aqueous phytochemical reaction medium
    const liquidGeo = new THREE.CylinderGeometry(1.41, 1.41, 2.35, 32);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0x064e3b,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const liquid = new THREE.Mesh(liquidGeo, liquidMat);
    liquid.position.y = -0.4;
    liquid.renderOrder = 2;
    scene.add(liquid);

    // PTFE Magnetic stir bar at bottom
    const stirGeo = new THREE.CapsuleGeometry(0.11, 0.72, 6, 12);
    const stirMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 });
    const stirBar = new THREE.Mesh(stirGeo, stirMat);
    stirBar.rotation.z = Math.PI / 2;
    stirBar.position.y = -1.48;
    scene.add(stirBar);

    // Instanced precursors / nuclei / capped nanoparticles inside beaker
    const count = 72;
    const sphereGeo = new THREE.IcosahedronGeometry(0.11, 1);
    const instMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.55,
    });
    const instances = new THREE.InstancedMesh(sphereGeo, instMat, count);
    instances.frustumCulled = false;
    scene.add(instances);

    // Seeds for deterministic particle orbits
    const seeds = Array.from({ length: count }, (_, i) => ({
      r: 0.22 + ((i * 37) % 100) / 100 * 0.98,
      y: -1.25 + ((i * 53) % 100) / 100 * 1.85,
      angle: ((i * 71) % 360) * (Math.PI / 180),
      speed: 0.55 + ((i * 19) % 10) * 0.08,
    }));

    const timerHandle = { id: 0, isTimeout: false };
    let disposed = false;
    let isVisible = true;
    const startMs = performance.now();

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    const updateInstances = (elapsed: number) => {
      const { progress: prog, polyphenolConc: conc } = stateRef.current;
      const lamer = evaluateLaMerState(prog, conc);

      controls.update();
      stirBar.rotation.y = elapsed * 4.2;

      _color.setHex(lamer.stage === 1 ? 0x92400e : lamer.stage === 2 ? 0x047857 : 0x065f46);
      liquidMat.color.copy(_color);

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const a = s.angle + elapsed * s.speed * (lamer.stage === 2 ? 1.4 : 0.8);
        const bob = Math.sin(elapsed * 1.5 + i) * 0.08;
        _dummy.position.set(Math.cos(a) * s.r, s.y + bob, Math.sin(a) * s.r);

        let scale = 0.45;
        if (lamer.stage === 1) {
          scale = 0.45 + (i % 3 === 0 ? 0.2 : 0);
          _color.setHex(i % 2 === 0 ? 0x38bdf8 : 0xf59e0b);
        } else if (lamer.stage === 2) {
          scale = 0.72 + Math.sin(elapsed * 3 + i) * 0.1;
          _color.setHex(0x10b981);
        } else {
          const sizeNorm = lamer.predictedDiameterNm / 24;
          scale = Math.max(0.55, Math.min(1.35, sizeNorm));
          _color.setHex(i % 4 === 0 ? 0x06b6d4 : 0x34d399);
        }

        _dummy.scale.setScalar(scale);
        _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.4, 0);
        _dummy.updateMatrix();
        instances.setMatrixAt(i, _dummy.matrix);
        instances.setColorAt(i, _color);
      }
      instances.instanceMatrix.needsUpdate = true;
      if (instances.instanceColor) instances.instanceColor.needsUpdate = true;
    };

    renderNowRef.current = () => {
      if (disposed) return;
      updateInstances((performance.now() - startMs) / 1000);
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      updateInstances((performance.now() - startMs) / 1000);
      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, timerHandle);
    };

    const stopObserving = observeContainerVisibility(container, (vis) => {
      const becameVisible = !isVisible && vis;
      isVisible = vis;
      if (!vis) {
        cancelScheduledFrame(timerHandle);
      } else if (becameVisible && !disposed) {
        tick();
      }
    });

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      stopObserving();
      cancelScheduledFrame(timerHandle);
      window.removeEventListener('resize', onResize);
      ctx.dispose();
    };
  }, []);

  return (
    <div
      className="relative h-full w-full min-h-[360px] rounded-xl overflow-hidden border border-slate-800/80 bg-[#05070A]"
      data-testid="lamer-3d-canvas"
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
