import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  dispose: () => void;
}

export function createStudioScene(
  container: HTMLElement,
  cameraPos: [number, number, number] = [0, 2.2, 6.2],
  fogColor = 0x05070a
): ThreeSceneContext {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(fogColor);
  scene.fog = new THREE.FogExp2(fogColor, 0.042);

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
  camera.position.set(...cameraPos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  // Warm/Cool 3-point studio lighting rig
  const hemiLight = new THREE.HemisphereLight(0x94a3b8, 0x071a12, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
  keyLight.position.set(5, 8, 6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x10b981, 1.45);
  rimLight.position.set(-6, 3, -5);
  scene.add(rimLight);

  const cyanFill = new THREE.PointLight(0x06b6d4, 1.2, 22);
  cyanFill.position.set(0, -3.5, 3.5);
  scene.add(cyanFill);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 14;
  controls.autoRotate = !isSoftwareGl;
  controls.autoRotateSpeed = 0.85;

  const dispose = () => {
    controls.dispose();
    envTex.dispose();
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else if (obj.material) {
          obj.material.dispose();
        }
      }
    });
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { scene, camera, renderer, controls, isSoftwareGl, dispose };
}

/**
 * Schedules the next frame safely on software WebGL via WebGL2 fenceSync + 80ms pause,
 * or standard requestAnimationFrame on hardware GPUs.
 */
export function scheduleNextFrame(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  cb: () => void,
  timerHandle: { id: number; isTimeout: boolean }
) {
  if (!isSoftwareGl) {
    timerHandle.isTimeout = false;
    timerHandle.id = window.requestAnimationFrame(cb);
    return;
  }

  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    timerHandle.isTimeout = true;
    timerHandle.id = window.setTimeout(cb, 80);
    return;
  }

  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      timerHandle.isTimeout = true;
      timerHandle.id = window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      timerHandle.isTimeout = true;
      timerHandle.id = window.setTimeout(cb, 80);
    }
  };
  timerHandle.isTimeout = true;
  timerHandle.id = window.setTimeout(poll, 5);
}

export function cancelScheduledFrame(timerHandle: { id: number; isTimeout: boolean }) {
  if (!timerHandle.id) return;
  if (timerHandle.isTimeout) {
    window.clearTimeout(timerHandle.id);
  } else {
    window.cancelAnimationFrame(timerHandle.id);
  }
  timerHandle.id = 0;
}

/**
 * Generates a soft radial contact shadow disc texture procedurally.
 */
export function createContactShadowMesh(radius = 2.4, yPos = -1.75): THREE.Mesh {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
  grad.addColorStop(0.55, 'rgba(6, 182, 212, 0.08)');
  grad.addColorStop(1, 'rgba(5, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.CircleGeometry(radius, 36);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.75,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = yPos;
  return mesh;
}

/**
 * Tracks whether a 3D viewport container is currently intersecting the screen
 * so offscreen WebGL scenes pause their loop and never starve the active scene.
 */
export function observeContainerVisibility(
  el: HTMLElement,
  onChange: (visible: boolean) => void
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onChange(entry.isIntersecting);
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(el);
  return () => observer.disconnect();
}

