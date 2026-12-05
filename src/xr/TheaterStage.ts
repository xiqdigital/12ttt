import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as xb from 'xrblocks';

import type {CatalogStore} from '../store/CatalogStore.ts';
import type {MediaItem} from '../types.ts';

const DUST_COUNT = 48;
const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();

/**
 * Interactive 3D floating poster showcase totem beneath the spatial theater screens.
 * Supports pinch/click interaction and automatic XR manipulation.
 */
class PosterTotem extends xb.MeshScript {
  private posterMat: THREE.MeshStandardMaterial;
  private frameMat: THREE.MeshStandardMaterial;
  private rimMat: THREE.MeshStandardMaterial;
  private textureLoader = new THREE.TextureLoader();
  private currentTexture: THREE.Texture | null = null;
  private currentPosterUrl = '';
  private targetScale = 1;
  private elapsed = 0;

  constructor(private readonly onCycleRequest: () => void) {
    const baseGeo = new THREE.BoxGeometry(0.32, 0.42, 0.022);
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x161b26,
      roughness: 0.32,
      metalness: 0.78,
    });
    super(baseGeo, frameMat);
    this.frameMat = frameMat;
    this.name = 'Featured 3D Poster Totem';
    this.position.set(0, 0.82, -1.24);
    this.xb = {
      manipulation: {
        actions: {
          translate: {faceCamera: true},
          rotate: {axis: 'y', space: 'world'},
          scale: {minScale: 0.65, maxScale: 1.5},
        },
      },
    };

    this.posterMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.06,
    });
    const posterPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.29, 0.39),
      this.posterMat,
    );
    posterPlane.position.z = 0.0125;
    posterPlane.name = 'Poster Front';
    this.add(posterPlane);

    this.rimMat = new THREE.MeshStandardMaterial({
      color: 0xe5a00d,
      emissive: 0xe5a00d,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.85,
    });
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.008, 0.028),
      this.rimMat,
    );
    topBar.position.y = 0.214;
    const bottomBar = topBar.clone();
    bottomBar.position.y = -0.214;

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.006, 12, 36),
      this.rimMat,
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -0.25;
    this.add(topBar, bottomBar, pedestalRing);
  }

  setMedia(item: MediaItem): void {
    _targetColor.set(item.accentHex || '#e5a00d');
    this.rimMat.color.copy(_targetColor);
    this.rimMat.emissive.copy(_targetColor);

    if (item.posterUrl === this.currentPosterUrl) return;
    this.currentPosterUrl = item.posterUrl;

    this.textureLoader.load(item.posterUrl, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const renderer = xb.core.renderer;
      if (renderer instanceof THREE.WebGLRenderer) {
        texture.anisotropy = Math.min(
          8,
          renderer.capabilities.getMaxAnisotropy(),
        );
      }
      if (this.currentTexture) {
        this.currentTexture.dispose();
      }
      this.currentTexture = texture;
      this.posterMat.map = texture;
      this.posterMat.needsUpdate = true;
    });
  }

  onObjectSelectStart(event: xb.SelectEvent): void {
    this.targetScale = 1.07;
    event.stopPropagation();
  }

  onObjectSelectEnd(event: xb.SelectEvent): void {
    this.targetScale = 1.0;
    const completed = (event as {completed?: boolean}).completed ?? true;
    if (completed) {
      this.onCycleRequest();
    }
    event.stopPropagation();
  }

  update(): void {
    const dt = Math.min(xb.getDeltaTime() || 0.016, 0.05);
    this.elapsed += dt;
    this.rotation.y = Math.sin(this.elapsed * 0.55) * 0.16;
    const nextScale = THREE.MathUtils.damp(
      this.scale.x,
      this.targetScale,
      8,
      dt,
    );
    this.scale.setScalar(nextScale);
  }

  dispose(): void {
    this.currentTexture?.dispose();
    this.posterMat.dispose();
    this.frameMat.dispose();
    this.rimMat.dispose();
    this.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
  }
}

/**
 * Composite 3D architectural cinema environment:
 * - Warm/cool 3-point lighting rig + RoomEnvironment PBR reflections
 * - Multi-part procedural cinema projector & acoustic podium
 * - Instanced drifting ambient light motes
 * - Interactive PosterTotem synchronized with CatalogStore
 */
export class TheaterStage extends xb.Script {
  private projectorGroup = new THREE.Group();
  private reelA?: THREE.Mesh;
  private reelB?: THREE.Mesh;
  private accentRingMat?: THREE.MeshStandardMaterial;
  private beamMat?: THREE.MeshBasicMaterial;
  private dustMesh?: THREE.InstancedMesh;
  private dustSeeds: Float32Array = new Float32Array(DUST_COUNT * 4);
  private totem?: PosterTotem;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private elapsed = 0;

  constructor(private readonly store: CatalogStore) {
    super();
  }

  init(): void {
    this.setupLightingAndEnvironment();
    this.buildProjectorPodium();
    this.buildAmbientDust();

    this.totem = new PosterTotem(() => {
      const list = this.store.getFilteredItems();
      if (list.length < 2) return;
      const idx = list.findIndex((i) => i.id === this.store.selectedId);
      const next = list[(idx + 1) % list.length];
      this.store.selectItem(next.id, false);
    });
    this.add(this.totem);
    this.syncWithSelection();
  }

  private setupLightingAndEnvironment(): void {
    // Cool sky/ground hemisphere fill
    const hemi = new THREE.HemisphereLight(0xdbe7ff, 0x161b26, 2.2);
    this.add(hemi);

    // Warm golden cinema key light
    const key = new THREE.DirectionalLight(0xffe4b8, 2.4);
    key.position.set(1.8, 3.4, 2.2);
    this.add(key);

    // Cool rim backlight for silhouette separation
    const rim = new THREE.DirectionalLight(0x7aa2f7, 1.3);
    rim.position.set(-2.2, 2.4, -2.5);
    this.add(rim);

    // Procedural RoomEnvironment for crisp metallic/glass PBR reflections
    const renderer = xb.core.renderer;
    const scene = xb.core.scene;
    if (renderer instanceof THREE.WebGLRenderer && scene && !scene.environment) {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = this.envRenderTarget.texture;
        pmrem.dispose();
      } catch {
        // Fallback safely if renderer context is not ready
      }
    }
  }

  private buildProjectorPodium(): void {
    this.projectorGroup.name = 'Cinema Projector Podium';
    this.projectorGroup.position.set(0, 0, -1.36);
    this.projectorGroup.xb = {pointerEvents: 'none'};

    const matteObsidian = new THREE.MeshStandardMaterial({
      color: 0x11151e,
      roughness: 0.78,
      metalness: 0.15,
    });
    const brushedMetal = new THREE.MeshStandardMaterial({
      color: 0x3b4459,
      roughness: 0.28,
      metalness: 0.88,
    });
    const brassTrim = new THREE.MeshStandardMaterial({
      color: 0xe5a00d,
      emissive: 0xe5a00d,
      emissiveIntensity: 0.35,
      roughness: 0.24,
      metalness: 0.9,
    });
    this.accentRingMat = brassTrim;

    const glassLens = new THREE.MeshPhysicalMaterial({
      color: 0xfff5dc,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
    });

    // 1. Acoustic floor plinth (grounded at y = 0)
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.62, 0.05, 40),
      matteObsidian,
    );
    basePlinth.position.y = 0.025;

    // 2. Luminous brass accent floor ring
    const floorRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.006, 12, 48),
      brassTrim,
    );
    floorRing.rotation.x = Math.PI / 2;
    floorRing.position.y = 0.052;

    // 3. Tapered projector column
    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.09, 0.34, 24),
      brushedMetal,
    );
    column.position.y = 0.22;

    // 4. Projector body housing
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.13, 0.18),
      matteObsidian,
    );
    body.position.set(0, 0.42, 0);

    // 5. Brushed titanium lens barrel
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.05, 0.09, 24),
      brushedMetal,
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.42, 0.11);

    // 6. Optical front glass element
    const optic = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      glassLens,
    );
    optic.rotation.x = Math.PI / 2;
    optic.position.set(0, 0.42, 0.145);

    // 7–8. Twin rotating 35mm film reels on top of chassis
    const reelGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.018, 24);
    this.reelA = new THREE.Mesh(reelGeo, brassTrim);
    this.reelA.rotation.z = Math.PI / 2;
    this.reelA.position.set(-0.075, 0.54, -0.02);

    this.reelB = new THREE.Mesh(reelGeo, brassTrim);
    this.reelB.rotation.z = Math.PI / 2;
    this.reelB.position.set(0.075, 0.54, -0.02);

    // 9. Subtle volumetric light cone upward toward spatial cards
    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xe5a00d,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, 0.85, 28, 1, true),
      this.beamMat,
    );
    beam.rotation.x = Math.PI;
    beam.position.set(0, 0.92, 0);

    this.projectorGroup.add(
      basePlinth,
      floorRing,
      column,
      body,
      barrel,
      optic,
      this.reelA,
      this.reelB,
      beam,
    );
    this.add(this.projectorGroup);
  }

  private buildAmbientDust(): void {
    const geo = new THREE.OctahedronGeometry(0.008, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf6c453,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    this.dustMesh = new THREE.InstancedMesh(geo, mat, DUST_COUNT);
    this.dustMesh.frustumCulled = false;
    this.dustMesh.xb = {pointerEvents: 'none'};

    for (let i = 0; i < DUST_COUNT; i++) {
      const angle = (i / DUST_COUNT) * Math.PI * 2 + Math.random() * 0.4;
      const radius = 0.8 + Math.random() * 1.9;
      const baseY = 0.4 + Math.random() * 1.9;
      const speed = 0.25 + Math.random() * 0.5;
      this.dustSeeds[i * 4] = angle;
      this.dustSeeds[i * 4 + 1] = radius;
      this.dustSeeds[i * 4 + 2] = baseY;
      this.dustSeeds[i * 4 + 3] = speed;
    }

    this.updateDustPositions(0);
    this.add(this.dustMesh);
  }

  private updateDustPositions(time: number): void {
    if (!this.dustMesh) return;
    for (let i = 0; i < DUST_COUNT; i++) {
      const angle = this.dustSeeds[i * 4] + time * 0.04 * this.dustSeeds[i * 4 + 3];
      const radius = this.dustSeeds[i * 4 + 1];
      const baseY = this.dustSeeds[i * 4 + 2];
      const speed = this.dustSeeds[i * 4 + 3];

      _dummy.position.set(
        Math.cos(angle) * radius,
        baseY + Math.sin(time * speed + i) * 0.08,
        Math.sin(angle) * radius - 1.1,
      );
      _dummy.rotation.set(time * 0.4, angle, 0);
      const s = 0.65 + 0.35 * Math.sin(time * speed * 1.4 + i);
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      this.dustMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.dustMesh.instanceMatrix.needsUpdate = true;
  }

  syncWithSelection(): void {
    const item = this.store.getSelectedItem();
    this.totem?.setMedia(item);
    _targetColor.set(item.accentHex || '#e5a00d');
    if (this.accentRingMat) {
      this.accentRingMat.color.copy(_targetColor);
      this.accentRingMat.emissive.copy(_targetColor);
    }
    if (this.beamMat) {
      this.beamMat.color.copy(_targetColor);
    }
  }

  update(): void {
    const dt = Math.min(xb.getDeltaTime() || 0.016, 0.05);
    this.elapsed += dt;
    if (this.reelA) this.reelA.rotation.x += dt * 0.9;
    if (this.reelB) this.reelB.rotation.x += dt * 0.9;
    this.updateDustPositions(this.elapsed);
  }

  dispose(): void {
    this.totem?.dispose();
    this.envRenderTarget?.dispose();
    this.projectorGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    if (this.dustMesh) {
      this.dustMesh.geometry.dispose();
      (this.dustMesh.material as THREE.Material).dispose();
    }
  }
}
