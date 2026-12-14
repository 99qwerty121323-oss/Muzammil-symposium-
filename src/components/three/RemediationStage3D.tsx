import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  cancelScheduledFrame,
  createContactShadowMesh,
  createStudioScene,
  observeContainerVisibility,
  scheduleNextFrame,
} from '../../lib/threeHelpers';
import { canExciteBandgap } from '../../lib/scienceMath';

export type RemediationModelId = 'adsorption' | 'photocatalysis' | 'antimicrobial';
export type AdsorbateIon = 'Pb2+' | 'Cd2+' | 'Cu2+' | 'Cr6+';
export type PhotocatalystType = 'neem_zno' | 'pristine_zno' | 'jatropha_tio2';
export type AntimicrobialMechanism = 1 | 2 | 3;

interface RemediationStage3DProps {
  activeModel: RemediationModelId;
  activeIon: AdsorbateIon;
  injectionCount: number;
  wavelengthNm: number;
  photocatalyst: PhotocatalystType;
  antimicrobialMech: AntimicrobialMechanism;
}

const BANDGAP_MAP: Record<PhotocatalystType, number> = {
  neem_zno: 2.95,
  pristine_zno: 3.37,
  jatropha_tio2: 3.2,
};

function wavelengthToColorHex(nm: number): number {
  if (nm < 380) return 0xa855f7; // UV violet
  if (nm < 450) return 0x3b82f6; // Blue-violet
  if (nm < 520) return 0x06b6d4; // Cyan
  if (nm < 570) return 0x10b981; // Green
  return 0xf59e0b; // Amber/Red
}

function buildAdsorptionScene(ion: AdsorbateIon) {
  const group = new THREE.Group();

  // Porous biochar / Fe3O4 substrate block
  const baseGeo = new THREE.BoxGeometry(4.4, 0.75, 3.0);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.18 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -1.1;
  group.add(base);

  // Embedded nZVI / Fe3O4 nanospheres
  const feGeo = new THREE.SphereGeometry(0.24, 16, 16);
  const feMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const fe = new THREE.Mesh(feGeo, feMat);
      fe.position.set(i * 1.2, -0.68, j * 0.85);
      group.add(fe);
    }
  }

  // Deprotonated -COO- / -OH / -NH2 functional ligand stalks
  const stalkGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8);
  const stalkMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3 });
  const headGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.35,
  });

  const sites: THREE.Vector3[] = [];
  for (let x = -1.6; x <= 1.6; x += 0.8) {
    for (let z = -1.0; z <= 1.0; z += 0.66) {
      const stalk = new THREE.Mesh(stalkGeo, stalkMat);
      stalk.position.set(x, -0.5, z);
      group.add(stalk);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(x, -0.25, z);
      group.add(head);
      sites.push(new THREE.Vector3(x, -0.05, z));
    }
  }

  // Heavy metal ions descending onto ligands
  const ionColor =
    ion === 'Pb2+' ? 0xf59e0b : ion === 'Cr6+' ? 0xef4444 : ion === 'Cd2+' ? 0xa855f7 : 0x38bdf8;
  const ionGeo = new THREE.IcosahedronGeometry(0.14, 1);
  const ionsGroup = new THREE.Group();
  sites.forEach((site, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: ionColor,
      roughness: 0.25,
      metalness: 0.45,
      emissive: ionColor,
      emissiveIntensity: 0.25,
    });
    const mesh = new THREE.Mesh(ionGeo, mat);
    mesh.position.set(site.x, 1.3 + (idx % 3) * 0.45, site.z);
    mesh.userData = { target: site, phase: idx * 0.55, isCr: ion === 'Cr6+' };
    ionsGroup.add(mesh);
  });
  group.add(ionsGroup);

  return { group, ionsGroup };
}

function buildPhotocatalysisScene() {
  const group = new THREE.Group();

  // Semiconductor crystal slab (Valence / Conduction visualization)
  const slabGeo = new THREE.CylinderGeometry(1.75, 1.85, 0.55, 6);
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.25,
    metalness: 0.35,
  });
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.y = -1.15;
  group.add(slab);

  // Mid-gap Urbach state translucent ring (visible for Neem ZnO 2.95 eV)
  const urbachGeo = new THREE.TorusGeometry(1.45, 0.045, 10, 36);
  const urbachMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 });
  const urbachRing = new THREE.Mesh(urbachGeo, urbachMat);
  urbachRing.rotation.x = Math.PI / 2;
  urbachRing.position.y = -0.22;
  group.add(urbachRing);

  // Conduction band upper ring
  const cbRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.04, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.7 })
  );
  cbRing.rotation.x = Math.PI / 2;
  cbRing.position.y = 0.55;
  group.add(cbRing);

  // Photon beams angled downward
  const beamGroup = new THREE.Group();
  const beamGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.75 });
  for (let i = -1; i <= 1; i++) {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(i * 0.85, 1.1, 0);
    beam.rotation.z = -0.35;
    beamGroup.add(beam);
  }
  group.add(beamGroup);

  // Excited electrons, holes & ROS / Azo dye cleavage dimers
  const carrierGroup = new THREE.Group();
  const cGeo = new THREE.SphereGeometry(0.1, 12, 12);
  for (let i = 0; i < 12; i++) {
    const isElectron = i % 2 === 0;
    const mat = new THREE.MeshBasicMaterial({ color: isElectron ? 0x22d3ee : 0x10b981 });
    const node = new THREE.Mesh(cGeo, mat);
    node.userData = { idx: i, isElectron };
    carrierGroup.add(node);
  }
  group.add(carrierGroup);

  return { group, urbachRing, beamMat, carrierGroup };
}

function buildAntimicrobialScene() {
  const group = new THREE.Group();

  // E. coli bacterial rod cell envelope (outer LPS + inner membrane)
  const cellGeo = new THREE.CapsuleGeometry(0.85, 2.1, 14, 28);
  const cellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d9488,
    roughness: 0.35,
    metalness: 0.08,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const cell = new THREE.Mesh(cellGeo, cellMat);
  cell.rotation.z = Math.PI / 2;
  cell.renderOrder = 2;
  group.add(cell);

  // Internal helical DNA strand
  const dnaPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 4;
    const x = -1.1 + (i / 40) * 2.2;
    dnaPts.push(new THREE.Vector3(x, Math.sin(t) * 0.28, Math.cos(t) * 0.28));
  }
  const dnaGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dnaPts), 40, 0.05, 8, false);
  const dnaMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.3,
  });
  const dna = new THREE.Mesh(dnaGeo, dnaMat);
  group.add(dna);

  // Green Ag / monoclinic CuO NPs & ROS / released ions
  const npGroup = new THREE.Group();
  const npGeo = new THREE.DodecahedronGeometry(0.16, 0);
  const npMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.22, metalness: 0.78 });
  for (let i = 0; i < 14; i++) {
    const np = new THREE.Mesh(npGeo, npMat);
    const angle = (i / 14) * Math.PI * 2;
    np.position.set(((i % 5) - 2) * 0.55, Math.sin(angle) * 1.15, Math.cos(angle) * 1.15);
    np.userData = { angle, xBase: ((i % 5) - 2) * 0.55, idx: i };
    npGroup.add(np);
  }
  group.add(npGroup);

  return { group, cellMat, dnaMat, npGroup };
}

export function RemediationStage3D({
  activeModel,
  activeIon,
  injectionCount,
  wavelengthNm,
  photocatalyst,
  antimicrobialMech,
}: RemediationStage3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    activeModel,
    activeIon,
    injectionCount,
    wavelengthNm,
    photocatalyst,
    antimicrobialMech,
  });

  const rebuildRef = useRef<((model: RemediationModelId, ion: AdsorbateIon) => void) | null>(null);
  const renderNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    propsRef.current = {
      activeModel,
      activeIon,
      injectionCount,
      wavelengthNm,
      photocatalyst,
      antimicrobialMech,
    };
    renderNowRef.current?.();
  }, [activeModel, activeIon, injectionCount, wavelengthNm, photocatalyst, antimicrobialMech]);

  useEffect(() => {
    rebuildRef.current?.(activeModel, activeIon);
  }, [activeModel, activeIon, injectionCount]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioScene(container, [0, 2.0, 6.3]);
    const { scene, camera, renderer, controls, isSoftwareGl } = ctx;
    scene.add(createContactShadowMesh(2.6, -1.85));

    let activeGroup: THREE.Group | null = null;
    let adsorptionHandles: ReturnType<typeof buildAdsorptionScene> | null = null;
    let photoHandles: ReturnType<typeof buildPhotocatalysisScene> | null = null;
    let bioHandles: ReturnType<typeof buildAntimicrobialScene> | null = null;
    let injectionTimestamp = performance.now();
    let disposed = false;
    let isVisible = true;
    const startMs = performance.now();

    const updateFrame = (elapsed: number) => {
      const st = propsRef.current;
      controls.update();

      if (st.activeModel === 'adsorption' && adsorptionHandles) {
        const cycleSec = (performance.now() - injectionTimestamp) / 1000;
        adsorptionHandles.ionsGroup.children.forEach((ionMesh) => {
          const mesh = ionMesh as THREE.Mesh;
          const { target, phase, isCr } = mesh.userData as {
            target: THREE.Vector3;
            phase: number;
            isCr: boolean;
          };
          const progress = Math.min(1, Math.max(0, (cycleSec - (phase % 1.2) * 0.35) / 2.2));
          const y = THREE.MathUtils.lerp(1.55, target.y, progress);
          mesh.position.set(
            target.x + Math.sin(elapsed * 2 + phase) * 0.04 * (1 - progress),
            y,
            target.z + Math.cos(elapsed * 2 + phase) * 0.04 * (1 - progress)
          );
          if (isCr && progress > 0.8) {
            (mesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
            (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x059669);
          }
        });
      } else if (st.activeModel === 'photocatalysis' && photoHandles) {
        const eg = BANDGAP_MAP[st.photocatalyst];
        const active = canExciteBandgap(st.wavelengthNm, eg);
        photoHandles.urbachRing.visible = st.photocatalyst === 'neem_zno';
        photoHandles.beamMat.color.setHex(wavelengthToColorHex(st.wavelengthNm));
        photoHandles.beamMat.opacity = active ? 0.85 : 0.25;

        photoHandles.carrierGroup.children.forEach((node) => {
          const { idx, isElectron } = node.userData as { idx: number; isElectron: boolean };
          const a = elapsed * (active ? 1.8 : 0.35) + (idx * Math.PI) / 6;
          const r = 0.85 + (idx % 3) * 0.35;
          const yBase = active ? (isElectron ? 0.55 : -0.65) : -0.95;
          node.position.set(Math.cos(a) * r, yBase + Math.sin(elapsed * 2.5 + idx) * 0.12, Math.sin(a) * r);
          node.scale.setScalar(active ? 1.1 : 0.55);
        });
      } else if (st.activeModel === 'antimicrobial' && bioHandles) {
        const mech = st.antimicrobialMech;
        bioHandles.cellMat.opacity = mech === 1 ? 0.28 : 0.42;
        bioHandles.dnaMat.emissiveIntensity = mech === 3 ? 0.95 : 0.25;
        bioHandles.npGroup.children.forEach((np) => {
          const { angle, xBase, idx } = np.userData as { angle: number; xBase: number; idx: number };
          const radius = mech === 1 ? 0.88 : mech === 2 ? 0.62 : 0.42;
          const a = angle + elapsed * (mech === 3 ? 1.4 : 0.65);
          np.position.set(xBase + Math.sin(elapsed + idx) * 0.08, Math.sin(a) * radius, Math.cos(a) * radius);
        });
      }
    };

    const mountActiveModel = (m: RemediationModelId, ion: AdsorbateIon) => {
      if (activeGroup) {
        scene.remove(activeGroup);
        activeGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((mat) => mat.dispose());
            else obj.material?.dispose();
          }
        });
      }
      adsorptionHandles = null;
      photoHandles = null;
      bioHandles = null;

      if (m === 'adsorption') {
        adsorptionHandles = buildAdsorptionScene(ion);
        activeGroup = adsorptionHandles.group;
        injectionTimestamp = performance.now();
      } else if (m === 'photocatalysis') {
        photoHandles = buildPhotocatalysisScene();
        activeGroup = photoHandles.group;
      } else {
        bioHandles = buildAntimicrobialScene();
        activeGroup = bioHandles.group;
      }
      scene.add(activeGroup);
      if (!disposed) {
        updateFrame((performance.now() - startMs) / 1000);
        renderer.render(scene, camera);
      }
    };

    rebuildRef.current = mountActiveModel;
    mountActiveModel(propsRef.current.activeModel, propsRef.current.activeIon);

    const timerHandle = { id: 0, isTimeout: false };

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

    renderNowRef.current = () => {
      if (disposed) return;
      updateFrame((performance.now() - startMs) / 1000);
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      updateFrame((performance.now() - startMs) / 1000);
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
      className="relative h-full w-full min-h-[380px] rounded-xl overflow-hidden border border-slate-800/80 bg-[#05070A]"
      data-testid="remediation-3d-canvas"
      data-model={activeModel}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
