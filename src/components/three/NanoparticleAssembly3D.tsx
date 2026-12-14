import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Layers, Pause, Play } from 'lucide-react';
import type { HeroMaterialId } from '../../data/paperContent';
import {
  cancelScheduledFrame,
  createContactShadowMesh,
  createStudioScene,
  observeContainerVisibility,
  scheduleNextFrame,
} from '../../lib/threeHelpers';

interface NanoparticleAssembly3DProps {
  materialId: HeroMaterialId;
}

const _vec3 = new THREE.Vector3();

function buildPolyphenolRing(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const ringGeo = new THREE.TorusGeometry(0.24, 0.032, 10, 6); // Hexagonal aromatic ring
  const ringMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.25,
    emissive: colorHex,
    emissiveIntensity: 0.18,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  g.add(ring);

  // Vicinal -OH oxygen donors
  const ohGeo = new THREE.SphereGeometry(0.065, 12, 12);
  const ohMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.2,
    metalness: 0.1,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.35,
  });
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const oh = new THREE.Mesh(ohGeo, ohMat);
    oh.position.set(Math.cos(angle) * 0.29, Math.sin(angle) * 0.29, 0);
    g.add(oh);
  }
  return g;
}

function buildAssemblyForMaterial(materialId: HeroMaterialId, isSoftwareGl: boolean) {
  const root = new THREE.Group();
  const coreGroup = new THREE.Group();
  const shellGroup = new THREE.Group();
  const ligandGroup = new THREE.Group();
  const carrierGroup = new THREE.Group();

  if (materialId === 'fe3o4_zno') {
    // Inner Magnetite Fe3O4 core (inverse spinel octahedral lattice)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.25,
      metalness: 0.88,
    });
    const coreSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86, 1), coreMat);
    coreGroup.add(coreSphere);

    const feNodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    const feMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.75,
      emissive: 0xb45309,
      emissiveIntensity: 0.25,
    });
    for (let i = 0; i < 12; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 12);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const node = new THREE.Mesh(feNodeGeo, feMat);
      node.position.setFromSphericalCoords(0.88, phi, theta);
      coreGroup.add(node);
    }

    // Outer Hexagonal Wurtzite ZnO shell
    const shellGeo = new THREE.CylinderGeometry(1.52, 1.52, 2.05, 6, 1, false);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.28,
      transmission: isSoftwareGl ? 0 : 0.65,
      ior: 1.9,
      depthWrite: false,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    shellMesh.renderOrder = 2;
    shellGroup.add(shellMesh);

    const wireGeo = new THREE.EdgesGeometry(shellGeo);
    const wireMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.75 });
    shellGroup.add(new THREE.LineSegments(wireGeo, wireMat));

    // Wurtzite Zn/O lattice spheres along shell vertices
    const znGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const znMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2, metalness: 0.5 });
    for (let ring = -1; ring <= 1; ring += 2) {
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        const atom = new THREE.Mesh(znGeo, znMat);
        atom.position.set(Math.cos(a) * 1.48, ring * 0.95, Math.sin(a) * 1.48);
        shellGroup.add(atom);
      }
    }
  } else if (materialId === 'wurtzite_zno') {
    // Hexagonal Wurtzite ZnO crystal lattice + mid-gap Urbach defect nodes
    const znMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.22, metalness: 0.65 });
    const oMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.15 });
    const urbachMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.2,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.6,
    });
    const bondMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.4 });
    const atomGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const bondGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 8);

    const coords: THREE.Vector3[] = [];
    for (let layer = -1; layer <= 1; layer++) {
      const y = layer * 0.85;
      coords.push(new THREE.Vector3(0, y, 0));
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + (layer === 0 ? Math.PI / 6 : 0);
        coords.push(new THREE.Vector3(Math.cos(a) * 1.18, y, Math.sin(a) * 1.18));
      }
    }

    coords.forEach((p, idx) => {
      const isDefect = idx === 4 || idx === 11 || idx === 16;
      const mat = isDefect ? urbachMat : idx % 2 === 0 ? znMat : oMat;
      const sphere = new THREE.Mesh(atomGeo, mat);
      sphere.position.copy(p);
      if (idx < 7) coreGroup.add(sphere);
      else shellGroup.add(sphere);
    });

    // Nearest-neighbor bonds
    for (let i = 0; i < coords.length; i++) {
      for (let j = i + 1; j < coords.length; j++) {
        const dist = coords[i].distanceTo(coords[j]);
        if (dist < 1.48) {
          const bond = new THREE.Mesh(bondGeo, bondMat);
          bond.position.copy(coords[i]).add(coords[j]).multiplyScalar(0.5);
          bond.scale.set(1, dist, 1);
          bond.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            coords[j].clone().sub(coords[i]).normalize()
          );
          shellGroup.add(bond);
        }
      }
    }
  } else if (materialId === 'anatase_tio2') {
    // Tetragonal Anatase TiO2 octahedra network
    const octGeo = new THREE.OctahedronGeometry(0.52, 0);
    const tiMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      roughness: 0.18,
      metalness: 0.35,
      transparent: true,
      opacity: 0.82,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xa7f3d0 });
    const offsets = [
      [0, 0, 0],
      [0.75, 0.62, 0],
      [-0.75, 0.62, 0],
      [0, -0.62, 0.75],
      [0, -0.62, -0.75],
      [0.75, -0.62, 0],
      [-0.75, -0.62, 0],
    ];
    offsets.forEach(([x, y, z], idx) => {
      const oct = new THREE.Mesh(octGeo, tiMat);
      oct.position.set(x, y, z);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(octGeo), edgeMat);
      wire.position.set(x, y, z);
      if (idx === 0) {
        coreGroup.add(oct);
        coreGroup.add(wire);
      } else {
        shellGroup.add(oct);
        shellGroup.add(wire);
      }
    });
  } else if (materialId === 'monoclinic_cuo') {
    // Monoclinic Tenorite CuO sheared planar ribbons
    const cuGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const oGeo = new THREE.SphereGeometry(0.12, 14, 14);
    const cuMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.25, metalness: 0.78 });
    const oMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4, metalness: 0.2 });

    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          // Monoclinic beta shear ~ 99.5 deg
          const x = ix * 0.82 + iz * 0.16;
          const y = iy * 0.76;
          const z = iz * 0.82;
          const isCu = (ix + iy + iz) % 2 === 0;
          const atom = new THREE.Mesh(isCu ? cuGeo : oGeo, isCu ? cuMat : oMat);
          atom.position.set(x, y, z);
          if (ix === 0 && iy === 0) coreGroup.add(atom);
          else shellGroup.add(atom);
        }
      }
    }
  } else {
    // nZVI-Biochar Composite: Porous carbon hexagon sheet + Fe0 nanospheres + captured Pb2+
    const sheetMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.82,
      metalness: 0.12,
    });
    const hexGeo = new THREE.CylinderGeometry(1.75, 1.85, 0.26, 6);
    const sheet = new THREE.Mesh(hexGeo, sheetMat);
    sheet.position.y = -0.35;
    coreGroup.add(sheet);

    const fe0Geo = new THREE.SphereGeometry(0.28, 18, 18);
    const fe0Mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.22,
      metalness: 0.9,
    });
    const pbGeo = new THREE.SphereGeometry(0.13, 14, 14);
    const pbMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.25,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
    });

    const sites = [
      [0, 0.05, 0],
      [0.85, 0.02, 0.48],
      [-0.82, 0.02, 0.52],
      [0.15, 0.02, -0.92],
      [-0.68, 0.02, -0.65],
    ];
    sites.forEach(([x, y, z]) => {
      const fe = new THREE.Mesh(fe0Geo, fe0Mat);
      fe.position.set(x, y, z);
      shellGroup.add(fe);
      const pb = new THREE.Mesh(pbGeo, pbMat);
      pb.position.set(x + 0.24, y + 0.34, z);
      shellGroup.add(pb);
    });
  }

  // Orbiting phytochemical capping ligands (Polyphenols / Quercetin / EGCG)
  for (let i = 0; i < 8; i++) {
    const ligand = buildPolyphenolRing(i % 2 === 0 ? 0x10b981 : 0x06b6d4);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 8);
    const theta = i * 1.85;
    ligand.position.setFromSphericalCoords(2.25, phi, theta);
    ligand.lookAt(0, 0, 0);
    ligand.userData.baseDir = ligand.position.clone().normalize();
    ligandGroup.add(ligand);
  }

  // Glowing valence/conduction electron-hole pairs
  const eGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const eMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const hMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  for (let i = 0; i < 10; i++) {
    const pair = new THREE.Mesh(eGeo, i % 2 === 0 ? eMat : hMat);
    const angle = (i / 10) * Math.PI * 2;
    pair.position.set(Math.cos(angle) * 1.78, Math.sin(angle * 2) * 0.75, Math.sin(angle) * 1.78);
    pair.userData.angle = angle;
    pair.userData.isElectron = i % 2 === 0;
    carrierGroup.add(pair);
  }

  root.add(coreGroup, shellGroup, ligandGroup, carrierGroup);
  return { root, coreGroup, shellGroup, ligandGroup, carrierGroup };
}

export function NanoparticleAssembly3D({ materialId }: NanoparticleAssembly3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const explodedRef = useRef(false);
  const autoRotateRef = useRef(true);
  const resetCamFnRef = useRef<(() => void) | null>(null);
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    isSoftwareGl: boolean;
    assembly: ReturnType<typeof buildAssemblyForMaterial>;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
    sceneRefs.current?.requestRender();
  }, [exploded]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioScene(container, [0, 1.85, 6.2]);
    const { scene, camera, renderer, controls, isSoftwareGl } = ctx;

    const contactShadow = createContactShadowMesh(2.5, -2.05);
    scene.add(contactShadow);

    let assembly = buildAssemblyForMaterial(materialId, isSoftwareGl);
    scene.add(assembly.root);

    let explodeFactor = 0;
    const timerHandle = { id: 0, isTimeout: false };
    let disposed = false;
    let isVisible = true;
    const startMs = performance.now();
    let prevMs = startMs;

    const triggerResetCamera = () => {
      camera.position.set(0, 1.85, 6.2);
      controls.target.set(0, 0, 0);
      controls.update();
      renderer.render(scene, camera);
    };
    resetCamFnRef.current = triggerResetCamera;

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

    const requestRender = () => {
      if (!disposed) {
        renderer.render(scene, camera);
      }
    };

    sceneRefs.current = { scene, isSoftwareGl, assembly, requestRender };

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - prevMs) / 1000, 0.08);
      prevMs = now;
      const elapsed = (now - startMs) / 1000;

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
      controls.update();

      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 6, dt);

      const cur = sceneRefs.current?.assembly;
      if (cur) {
        cur.shellGroup.scale.setScalar(1 + explodeFactor * 0.24);
        cur.ligandGroup.children.forEach((child, idx) => {
          const dir = child.userData.baseDir as THREE.Vector3 | undefined;
          if (dir) {
            const dist = 2.25 + explodeFactor * 0.95;
            _vec3.copy(dir).multiplyScalar(dist);
            child.position.copy(_vec3);
          }
          child.rotation.z = elapsed * 0.4 + idx;
        });
        cur.ligandGroup.rotation.y = elapsed * 0.16;

        cur.carrierGroup.children.forEach((p, idx) => {
          const baseAngle = (p.userData.angle as number) || 0;
          const speed = p.userData.isElectron ? 0.9 : -0.55;
          const a = baseAngle + elapsed * speed;
          const r = 1.75 + explodeFactor * 0.45;
          p.position.set(Math.cos(a) * r, Math.sin(a * 2 + idx) * 0.72, Math.sin(a) * r);
        });
      }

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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      stopObserving();
      cancelScheduledFrame(timerHandle);
      window.removeEventListener('resize', onResize);
      ctx.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Swap crystal geometry cleanly when materialId changes without recreating WebGL context
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.scene.remove(refs.assembly.root);
    refs.assembly.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
    const nextAssembly = buildAssemblyForMaterial(materialId, refs.isSoftwareGl);
    refs.scene.add(nextAssembly.root);
    refs.assembly = nextAssembly;
    refs.requestRender();
  }, [materialId]);

  return (
    <div
      className="relative h-full w-full min-h-[380px] rounded-xl overflow-hidden border border-slate-800/80 bg-[#05070A]"
      data-testid="hero-3d-canvas"
      data-material={materialId}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Sleek Bottom Dock — zero center occlusion, no backdrop-filter over WebGL */}
      <div className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-lg border border-slate-700/70 bg-[#0B0F17]/95 px-3 py-1.5 text-xs">
        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className={`flex items-center gap-1.5 rounded px-2.5 py-1 font-medium whitespace-nowrap shrink-0 transition-colors ${
            exploded
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{exploded ? 'Collapse Layers' : 'Exploded View'}</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="flex items-center gap-1.5 rounded px-2.5 py-1 font-medium text-slate-300 hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 transition-colors"
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{autoRotate ? 'Pause Orbit' : 'Auto Orbit'}</span>
        </button>

        <button
          type="button"
          onClick={() => resetCamFnRef.current?.()}
          className="flex items-center gap-1.5 rounded px-2.5 py-1 font-medium text-slate-300 hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Camera</span>
        </button>
      </div>
    </div>
  );
}
