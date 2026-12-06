import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ProductSpec } from './products';
import {
  createCartonTextures,
  disposeCartonTextures,
  type CartonTextureSet,
} from './cartonTextures';

export const CARTON_W = 1.62;
export const CARTON_H = 2.42;
export const CARTON_D = 0.72;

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
    return false;
  }
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();
  return envTex;
}

export interface CartonAssembly {
  root: THREE.Group;
  tiltGroup: THREE.Group;
  lidGroup: THREE.Group;
  payloadGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  textures: CartonTextureSet;
  dispose: () => void;
}

function createSerumBottleGroup(
  product: ProductSpec,
  isSoftwareGl: boolean,
): THREE.Group {
  const bottle = new THREE.Group();
  const isJar =
    product.id === 'hyaluronic' || product.id === 'rose-barrier';

  if (isJar) {
    // Wide frosted glass apothecary jar
    const jarGeo = new THREE.CylinderGeometry(0.46, 0.44, 0.62, 28);
    const jarMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.75,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 0.96,
      ior: 1.5,
      thickness: 0.3,
      clearcoat: 0.8,
    });
    const jarMesh = new THREE.Mesh(jarGeo, jarMat);
    jarMesh.position.y = 0.31;
    jarMesh.renderOrder = 2;
    bottle.add(jarMesh);

    // Cream core inside jar
    const creamGeo = new THREE.CylinderGeometry(0.39, 0.38, 0.52, 24);
    const creamMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(product.bottleTint).lerp(
        new THREE.Color('#fff9f5'),
        0.55,
      ),
      roughness: 0.42,
      metalness: 0.0,
    });
    const creamMesh = new THREE.Mesh(creamGeo, creamMat);
    creamMesh.position.y = 0.29;
    bottle.add(creamMesh);

    // Matte charcoal/brushed cap
    const capGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.2, 28);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c21,
      roughness: 0.38,
      metalness: 0.2,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 0.71;
    bottle.add(capMesh);

    // Subtle label band on jar
    const bandGeo = new THREE.CylinderGeometry(0.464, 0.464, 0.3, 28, 1, true);
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7f2,
      roughness: 0.75,
      metalness: 0.0,
    });
    const bandMesh = new THREE.Mesh(bandGeo, bandMat);
    bandMesh.position.y = 0.31;
    bottle.add(bandMesh);
  } else {
    // Tall slender glass serum bottle via LatheGeometry
    const points = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.34, 0.0),
      new THREE.Vector2(0.36, 0.05),
      new THREE.Vector2(0.36, 0.78),
      new THREE.Vector2(0.28, 0.92),
      new THREE.Vector2(0.16, 0.98),
      new THREE.Vector2(0.16, 1.12),
    ];
    const glassGeo = new THREE.LatheGeometry(points, 28);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(product.bottleTint).lerp(
        new THREE.Color('#ffffff'),
        0.35,
      ),
      roughness: 0.14,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.68 : 0.96,
      ior: 1.52,
      thickness: 0.4,
      clearcoat: 1.0,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 2;
    bottle.add(glassMesh);

    // Inner serum liquid core
    const liqGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.68, 24);
    const liqMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(product.bottleTint),
      roughness: 0.25,
      metalness: 0.05,
    });
    const liqMesh = new THREE.Mesh(liqGeo, liqMat);
    liqMesh.position.y = 0.42;
    bottle.add(liqMesh);

    // Minimalist cream wrap label
    const labelGeo = new THREE.CylinderGeometry(0.364, 0.364, 0.48, 28, 1, true);
    const labelMat = new THREE.MeshStandardMaterial({
      color: 0xfbf9f5,
      roughness: 0.78,
      metalness: 0.0,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.42;
    bottle.add(labelMesh);

    // Brushed collar
    const collarGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.18, 24);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xd4c7b4,
      roughness: 0.28,
      metalness: 0.75,
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.y = 1.14;
    bottle.add(collarMesh);

    // Matte rubber dropper bulb
    const bulbGeo = new THREE.CapsuleGeometry(0.125, 0.22, 8, 16);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      roughness: 0.65,
      metalness: 0.05,
    });
    const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.y = 1.38;
    bottle.add(bulbMesh);
  }

  return bottle;
}

export function buildCartonAssembly(
  product: ProductSpec,
  index: number,
  anisotropy: number,
  isSoftwareGl: boolean,
): CartonAssembly {
  const textures = createCartonTextures(product, anisotropy);
  const disposables: { dispose: () => void }[] = [];

  const root = new THREE.Group();
  root.userData.productIndex = index;
  root.userData.productId = product.id;

  const tiltGroup = new THREE.Group();
  root.add(tiltGroup);

  const paperMatProps = {
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.02,
  };

  const frontMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.front,
  });
  const backMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.back,
  });
  const leftMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.sideLeft,
  });
  const rightMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.sideRight,
  });
  const topMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.top,
  });
  const bottomMat = new THREE.MeshStandardMaterial({
    ...paperMatProps,
    map: textures.bottom,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd4,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.BackSide,
  });

  disposables.push(
    frontMat,
    backMat,
    leftMat,
    rightMat,
    topMat,
    bottomMat,
    innerMat,
  );

  // Outer walls (open top so lid reveal shows real interior!)
  const frontGeo = new THREE.PlaneGeometry(CARTON_W, CARTON_H);
  const sideGeo = new THREE.PlaneGeometry(CARTON_D, CARTON_H);
  const bottomGeo = new THREE.PlaneGeometry(CARTON_W, CARTON_D);
  disposables.push(frontGeo, sideGeo, bottomGeo);

  const frontPanel = new THREE.Mesh(frontGeo, frontMat);
  frontPanel.position.z = CARTON_D / 2;
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  tiltGroup.add(frontPanel);

  const backPanel = new THREE.Mesh(frontGeo, backMat);
  backPanel.position.z = -CARTON_D / 2;
  backPanel.rotation.y = Math.PI;
  backPanel.castShadow = true;
  backPanel.receiveShadow = true;
  tiltGroup.add(backPanel);

  const leftPanel = new THREE.Mesh(sideGeo, leftMat);
  leftPanel.position.x = -CARTON_W / 2;
  leftPanel.rotation.y = -Math.PI / 2;
  leftPanel.castShadow = true;
  leftPanel.receiveShadow = true;
  tiltGroup.add(leftPanel);

  const rightPanel = new THREE.Mesh(sideGeo, rightMat);
  rightPanel.position.x = CARTON_W / 2;
  rightPanel.rotation.y = Math.PI / 2;
  rightPanel.castShadow = true;
  rightPanel.receiveShadow = true;
  tiltGroup.add(rightPanel);

  const bottomPanel = new THREE.Mesh(bottomGeo, bottomMat);
  bottomPanel.position.y = -CARTON_H / 2;
  bottomPanel.rotation.x = Math.PI / 2;
  tiltGroup.add(bottomPanel);

  // Inner carton cavity liner
  const innerGeo = new THREE.BoxGeometry(
    CARTON_W - 0.02,
    CARTON_H - 0.02,
    CARTON_D - 0.02,
  );
  disposables.push(innerGeo);
  const innerLiner = new THREE.Mesh(innerGeo, innerMat);
  innerLiner.position.y = -0.01;
  tiltGroup.add(innerLiner);

  // Hinged Top Lid Group (pivoted at back-top edge!)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, CARTON_H / 2, -CARTON_D / 2);
  tiltGroup.add(lidGroup);

  const lidPlateGeo = new THREE.BoxGeometry(CARTON_W, 0.026, CARTON_D);
  disposables.push(lidPlateGeo);
  const lidInsideMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd4,
    roughness: 0.9,
  });
  const lidEdgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(product.cartonSideColor),
    roughness: 0.8,
  });
  disposables.push(lidInsideMat, lidEdgeMat);

  const lidPlate = new THREE.Mesh(lidPlateGeo, [
    lidEdgeMat,
    lidEdgeMat,
    topMat,
    lidInsideMat,
    lidEdgeMat,
    lidEdgeMat,
  ]);
  lidPlate.position.set(0, 0.013, CARTON_D / 2);
  lidPlate.castShadow = true;
  lidGroup.add(lidPlate);

  // Front tuck flap attached to front of lid
  const tuckGeo = new THREE.BoxGeometry(CARTON_W - 0.05, 0.16, 0.018);
  disposables.push(tuckGeo);
  const tuckMesh = new THREE.Mesh(tuckGeo, lidInsideMat);
  tuckMesh.position.set(0, -0.075, CARTON_D - 0.012);
  lidGroup.add(tuckMesh);

  // Rising Payload Group (3D bottle/jar + botanical ingredient cutout)
  const payloadGroup = new THREE.Group();
  payloadGroup.position.set(0, 0.1, 0);
  payloadGroup.visible = false;
  tiltGroup.add(payloadGroup);

  const vessel = createSerumBottleGroup(product, isSoftwareGl);
  vessel.position.set(0.18, 0, 0.06);
  vessel.scale.setScalar(1.12);
  vessel.rotation.z = -0.1;
  payloadGroup.add(vessel);

  const ingGeo = new THREE.PlaneGeometry(1.32, 1.32);
  const ingMat = new THREE.MeshBasicMaterial({
    map: textures.ingredientSprite,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(ingGeo, ingMat);
  const ingMesh = new THREE.Mesh(ingGeo, ingMat);
  ingMesh.position.set(-0.28, 0.92, -0.14);
  ingMesh.rotation.z = 0.18;
  ingMesh.renderOrder = 3;
  payloadGroup.add(ingMesh);

  // Invisible simplified raycast proxy for fast picking
  const proxyGeo = new THREE.BoxGeometry(
    CARTON_W + 0.1,
    CARTON_H + 0.1,
    CARTON_D + 0.1,
  );
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(proxyGeo, proxyMat);
  const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
  hitProxy.layers.set(1);
  hitProxy.userData.productIndex = index;
  tiltGroup.add(hitProxy);

  const dispose = () => {
    disposeCartonTextures(textures);
    disposables.forEach((d) => d.dispose());
    vessel.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  };

  return {
    root,
    tiltGroup,
    lidGroup,
    payloadGroup,
    hitProxy,
    textures,
    dispose,
  };
}
