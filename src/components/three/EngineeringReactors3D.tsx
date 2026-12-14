import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  cancelScheduledFrame,
  createContactShadowMesh,
  createStudioScene,
  observeContainerVisibility,
  scheduleNextFrame,
} from '../../lib/threeHelpers';

export type EngineeringModeId = 'magnetic' | 'solar_ptr';

interface EngineeringReactors3DProps {
  mode: EngineeringModeId;
  magnetActive: boolean;
  solarIntensity: number; // 0.3..1.0
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function EngineeringReactors3D({
  mode,
  magnetActive,
  solarIntensity,
}: EngineeringReactors3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ mode, magnetActive, solarIntensity });
  const renderNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    propsRef.current = { mode, magnetActive, solarIntensity };
    renderNowRef.current?.();
  }, [mode, magnetActive, solarIntensity]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioScene(container, [0.4, 2.3, 6.8]);
    const { scene, camera, renderer, controls, isSoftwareGl } = ctx;
    scene.add(createContactShadowMesh(3.2, -1.85));

    // Group A: NdFeB Magnetic Core-Shell Separator
    const magGroup = new THREE.Group();
    const chamberGeo = new THREE.CylinderGeometry(1.15, 1.15, 4.4, 28);
    const chamberMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.12,
      metalness: 0.06,
      transparent: true,
      opacity: isSoftwareGl ? 0.25 : 0.22,
      depthWrite: false,
    });
    const chamber = new THREE.Mesh(chamberGeo, chamberMat);
    chamber.rotation.z = Math.PI / 2;
    chamber.renderOrder = 3;
    magGroup.add(chamber);

    // NdFeB External Permanent Magnet Bar
    const magnetBlock = new THREE.Group();
    const nPole = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.55, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3, metalness: 0.5 })
    );
    nPole.position.x = -0.55;
    const sPole = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.55, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.5 })
    );
    sPole.position.x = 0.55;
    magnetBlock.add(nPole, sPole);
    magnetBlock.position.set(0, 1.75, 0);
    magGroup.add(magnetBlock);

    // Instanced Fe3O4@ZnO nanoparticles inside flow chamber
    const npCount = 64;
    const npGeo = new THREE.IcosahedronGeometry(0.095, 1);
    const npMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.65 });
    const npInst = new THREE.InstancedMesh(npGeo, npMat, npCount);
    npInst.frustumCulled = false;
    magGroup.add(npInst);

    const npSeeds = Array.from({ length: npCount }, (_, i) => ({
      x: -1.9 + ((i * 31) % 100) / 100 * 3.8,
      y: -0.75 + ((i * 47) % 100) / 100 * 1.5,
      z: -0.7 + ((i * 61) % 100) / 100 * 1.4,
      speed: 0.45 + (i % 5) * 0.12,
    }));
    scene.add(magGroup);

    // Group B: Solar Parabolic Trough Reactor (PTR / CPC)
    const ptrGroup = new THREE.Group();
    const troughPts: THREE.Vector2[] = [];
    for (let i = -12; i <= 12; i++) {
      const x = i * 0.16;
      const y = 0.22 * x * x - 1.25;
      troughPts.push(new THREE.Vector2(x, y));
    }
    for (let i = 12; i >= -12; i--) {
      const x = i * 0.16;
      const y = 0.22 * x * x - 1.36;
      troughPts.push(new THREE.Vector2(x, y));
    }
    const troughShape = new THREE.Shape(troughPts);
    const troughGeo = new THREE.ExtrudeGeometry(troughShape, { depth: 4.2, bevelEnabled: false });
    troughGeo.center();
    const troughMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.16,
      metalness: 0.92,
    });
    const trough = new THREE.Mesh(troughGeo, troughMat);
    trough.rotation.y = Math.PI / 2;
    trough.position.y = -0.75;
    ptrGroup.add(trough);

    // Immobilized TiO2/ZnO focal absorber tube
    const tubeGeo = new THREE.CylinderGeometry(0.24, 0.24, 4.4, 24);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.25,
      metalness: 0.2,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.rotation.z = Math.PI / 2;
    tube.position.y = 0.35;
    ptrGroup.add(tube);

    // Concentrated solar rays converging onto focal tube
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.55 });
    const rayGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6);
    for (let i = -2; i <= 2; i++) {
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set(i * 0.85, 1.35, 0);
      ptrGroup.add(ray);
    }
    ptrGroup.visible = false;
    scene.add(ptrGroup);

    const timerHandle = { id: 0, isTimeout: false };
    let disposed = false;
    let isVisible = true;
    let pullBlend = 0;
    const startMs = performance.now();
    let prevMs = startMs;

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

    const updateFrame = (dt: number, elapsed: number) => {
      const { mode: curMode, magnetActive: magOn, solarIntensity: solar } = propsRef.current;

      controls.update();
      magGroup.visible = curMode === 'magnetic';
      ptrGroup.visible = curMode === 'solar_ptr';

      if (curMode === 'magnetic') {
        pullBlend = THREE.MathUtils.damp(pullBlend, magOn ? 1 : 0, 4.5, dt);
        magnetBlock.position.y = THREE.MathUtils.lerp(2.25, 1.52, pullBlend);

        for (let i = 0; i < npCount; i++) {
          const s = npSeeds[i];
          const flowX = ((s.x + elapsed * s.speed * (1 - pullBlend * 0.92) + 2.0) % 4.0) - 2.0;
          const targetX = THREE.MathUtils.lerp(flowX, (i % 11 - 5) * 0.16, pullBlend);
          const targetY = THREE.MathUtils.lerp(s.y + Math.sin(elapsed * 2 + i) * 0.08, 0.88, pullBlend);
          const targetZ = THREE.MathUtils.lerp(s.z, ((i % 5) - 2) * 0.18, pullBlend);

          _dummy.position.set(targetX, targetY, targetZ);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          npInst.setMatrixAt(i, _dummy.matrix);
          _color.setHex(i % 3 === 0 ? 0x06b6d4 : 0x10b981);
          npInst.setColorAt(i, _color);
        }
        npInst.instanceMatrix.needsUpdate = true;
        if (npInst.instanceColor) npInst.instanceColor.needsUpdate = true;
      } else {
        rayMat.opacity = 0.2 + solar * 0.65;
        tubeMat.emissiveIntensity = 0.25 + solar * 0.7;
      }
    };

    renderNowRef.current = () => {
      if (disposed) return;
      updateFrame(0.05, (performance.now() - startMs) / 1000);
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - prevMs) / 1000, 0.08);
      prevMs = now;
      updateFrame(dt, (now - startMs) / 1000);

      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, timerHandle);
    };

    const stopObserving = observeContainerVisibility(container, (vis) => {
      const becameVisible = !isVisible && vis;
      isVisible = vis;
      if (!vis) {
        cancelScheduledFrame(timerHandle);
      } else if (becameVisible && !disposed) {
        prevMs = performance.now();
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
      data-testid="engineering-3d-canvas"
      data-mode={mode}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
