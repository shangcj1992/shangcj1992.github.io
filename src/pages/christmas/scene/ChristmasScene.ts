import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { AuroraTheme, MemoryItem } from '../types/christmas';
import { createGlowSpriteTexture, createPresetMemoryTexture } from '../utils/proceduralTextures';
import {
  AURORA_SKY_FRAGMENT,
  AURORA_SKY_VERTEX,
  GROUND_GLOW_FRAGMENT,
  GROUND_GLOW_VERTEX,
  TREE_PARTICLE_FRAGMENT,
  TREE_PARTICLE_VERTEX,
} from './shaders';

interface NeedleInstance {
  treePos: THREE.Vector3;
  bloomPos: THREE.Vector3;
  treeQuat: THREE.Quaternion;
  rotAxis: THREE.Vector3;
  rotSpeed: number;
  scale: number;
  phase: number;
}

interface MorphableObject {
  mesh: THREE.Object3D;
  treePos: THREE.Vector3;
  bloomPos: THREE.Vector3;
  treeRot: THREE.Euler;
  rotSpeed: THREE.Vector3;
  floatPhase: number;
  baseScale: number;
}

interface ShootingStar {
  group: THREE.Group;
  start: THREE.Vector3;
  control: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  speed: number;
}

export interface SceneCallbacks {
  onSelectMemory: (memoryId: string) => void;
  onSelectGift: (giftIndex: number) => void;
}

const THEME_CONFIGS: Record<
  AuroraTheme,
  {
    topColor: number;
    horizonColor: number;
    aurora1: number;
    aurora2: number;
    groundGlow: number;
  }
> = {
  aurora: {
    topColor: 0x0a1c3d,
    horizonColor: 0x164273,
    aurora1: 0x38f9d7,
    aurora2: 0x4facfe,
    groundGlow: 0xff9442,
  },
  nebula: {
    topColor: 0x150a30,
    horizonColor: 0x2d1b5e,
    aurora1: 0xd97bff,
    aurora2: 0x67e8f9,
    groundGlow: 0xff77a8,
  },
  warm: {
    topColor: 0x1d0d24,
    horizonColor: 0x3d1c2e,
    aurora1: 0xffbe5c,
    aurora2: 0xff6b70,
    groundGlow: 0xffa63d,
  },
};

export class ChristmasScene {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private controls: OrbitControls;

  private clock = new THREE.Clock();
  private rafId: number | null = null;
  private isDisposed = false;

  // 粒子化展开进度: 0 = 圣诞树静谧态, 1 = 全部粒子化展开态
  private targetMorph = 0;
  private currentMorph = 0;

  // Shader uniforms
  private skyUniforms!: {
    uTime: { value: number };
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uAuroraColor1: { value: THREE.Color };
    uAuroraColor2: { value: THREE.Color };
  };
  private treeUniforms!: {
    uTime: { value: number };
    uMorph: { value: number };
    uPixelRatio: { value: number };
  };
  private groundGlowUniforms!: {
    uTime: { value: number };
    uMorph: { value: number };
    uGlowColor: { value: THREE.Color };
  };

  // 场景核心组件
  private trunkMesh!: THREE.Mesh;
  private needleMesh!: THREE.InstancedMesh;
  private needleData: NeedleInstance[] = [];
  private needleDummy = new THREE.Object3D();
  private topStarGroup!: THREE.Group;
  private ornaments: MorphableObject[] = [];
  private giftBoxes: MorphableObject[] = [];
  private memoryFrames: Array<MorphableObject & { memoryId: string; pictureMat: THREE.MeshBasicMaterial }> = [];
  private snowPoints!: THREE.Points;
  private snowVelocities: Float32Array = new Float32Array(0);
  private shootingStars: ShootingStar[] = [];
  private glowTexture: THREE.CanvasTexture;

  // 射线检测（点击礼盒与相框）
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = new THREE.Vector2();
  private interactiveMeshes: THREE.Object3D[] = [];

  constructor(container: HTMLElement, memories: MemoryItem[], callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.glowTexture = createGlowSpriteTexture();

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0d2748, 0.0085);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 220);
    this.applyResponsiveCamera(width, height, true);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    // 后期辉光处理（高阈值低强度，确保绿树、相框、礼盒锐利不糊白）
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.36, 0.85);
    this.composer.addPass(this.bloomPass);

    // 轨道控制器
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 32;
    this.controls.maxPolarAngle = Math.PI * 0.51;
    this.controls.minPolarAngle = Math.PI * 0.15;
    this.controls.target.set(0, 4.4, 0);
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.38;

    this.setupLights();
    this.buildAuroraSky();
    this.buildMountainsAndGround();
    this.buildTrunk();
    this.buildFoliageNeedles();
    this.buildTreeParticles();
    this.buildTopStar();
    this.buildOrnaments();
    this.buildMemoryFrames(memories);
    this.buildGiftBoxes();
    this.buildSnowfall();

    this.bindEvents();
    this.animate();
  }

  private setupLights(): void {
    const ambient = new THREE.AmbientLight(0x88b4e6, 0.85);
    this.scene.add(ambient);

    const topWarmLight = new THREE.PointLight(0xffd27d, 2.6, 28);
    topWarmLight.position.set(0, 10.5, 2);
    this.scene.add(topWarmLight);

    const hearthLight = new THREE.PointLight(0xff8c42, 2.2, 18);
    hearthLight.position.set(0, 1.8, 0);
    this.scene.add(hearthLight);

    const rimLight = new THREE.DirectionalLight(0x66d9ff, 0.9);
    rimLight.position.set(-10, 12, -12);
    this.scene.add(rimLight);
  }

  private buildAuroraSky(): void {
    const cfg = THEME_CONFIGS.aurora;
    this.skyUniforms = {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(cfg.topColor) },
      uHorizonColor: { value: new THREE.Color(cfg.horizonColor) },
      uAuroraColor1: { value: new THREE.Color(cfg.aurora1) },
      uAuroraColor2: { value: new THREE.Color(cfg.aurora2) },
    };

    const skyGeo = new THREE.SphereGeometry(110, 48, 32);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_SKY_VERTEX,
      fragmentShader: AURORA_SKY_FRAGMENT,
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(skyMesh);
  }

  private buildMountainsAndGround(): void {
    // 雪地基底（冰蓝雪原质感，不黑沉）
    const groundGeo = new THREE.CircleGeometry(65, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x123052,
      roughness: 0.84,
      metalness: 0.14,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    this.scene.add(ground);

    // 树底暖金色光晕
    this.groundGlowUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uGlowColor: { value: new THREE.Color(THEME_CONFIGS.aurora.groundGlow) },
    };
    const glowGeo = new THREE.PlaneGeometry(14, 14);
    const glowMat = new THREE.ShaderMaterial({
      vertexShader: GROUND_GLOW_VERTEX,
      fragmentShader: GROUND_GLOW_FRAGMENT,
      uniforms: this.groundGlowUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    glowMesh.rotation.x = -Math.PI / 2;
    glowMesh.position.y = 0.01;
    this.scene.add(glowMesh);

    // 远景雪山环绕剪影（带冰川雪顶渐变，告别纯黑剪影）
    const mountainGroup = new THREE.Group();
    const peakCount = 28;
    const peakMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.12,
      flatShading: true,
    });

    const baseCol = new THREE.Color(0x163961);
    const midCol = new THREE.Color(0x285a8f);
    const snowCapCol = new THREE.Color(0x9bc7f0);

    for (let i = 0; i < peakCount; i++) {
      const angle = (i / peakCount) * Math.PI * 2;
      const dist = 37 + (i % 3) * 8;
      const height = 10 + ((i * 7) % 12);
      const radius = 6.5 + ((i * 3) % 5);
      const geo = new THREE.ConeGeometry(radius, height, 6);

      // 为雪山锥体添加高度顶点色：山脚深冰蓝 -> 山腰幽蓝 -> 峰顶银白积雪
      const posAttr = geo.getAttribute('position');
      const colors = new Float32Array(posAttr.count * 3);
      for (let v = 0; v < posAttr.count; v++) {
        const yNorm = THREE.MathUtils.clamp((posAttr.getY(v) + height * 0.5) / height, 0, 1);
        const c = new THREE.Color();
        if (yNorm < 0.55) {
          c.lerpColors(baseCol, midCol, yNorm / 0.55);
        } else {
          c.lerpColors(midCol, snowCapCol, (yNorm - 0.55) / 0.45);
        }
        colors[v * 3] = c.r;
        colors[v * 3 + 1] = c.g;
        colors[v * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mesh = new THREE.Mesh(geo, peakMat);
      mesh.position.set(Math.cos(angle) * dist, height * 0.45 - 0.5, Math.sin(angle) * dist);
      mesh.rotation.y = angle + i * 0.4;
      mountainGroup.add(mesh);
    }
    this.scene.add(mountainGroup);

    // 远空柔和冬夜明月
    const moonGroup = new THREE.Group();
    moonGroup.position.set(-16, 17, -42);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xeaf4ff });
    const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 24), moonMat);
    moonGroup.add(moonDisc);
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: 0xaad4ff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    moonHalo.scale.set(9.5, 9.5, 1);
    moonGroup.add(moonHalo);
    this.scene.add(moonGroup);
  }

  private buildTrunk(): void {
    const geo = new THREE.CylinderGeometry(0.18, 0.42, 1.5, 12);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x4a2c1d,
      roughness: 0.9,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    this.trunkMesh = new THREE.Mesh(geo, mat);
    this.trunkMesh.position.y = 0.72;
    this.scene.add(this.trunkMesh);
  }

  private buildFoliageNeedles(): void {
    const count = 2600;
    // 用纤细立体四棱锥模拟松叶簇，形成饱满真实的树冠体积感
    const geo = new THREE.ConeGeometry(0.16, 0.48, 4);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.08,
      flatShading: true,
    });

    this.needleMesh = new THREE.InstancedMesh(geo, mat, count);
    const palette = [
      new THREE.Color(0x0a4b33), // 深松绿
      new THREE.Color(0x0f6b47), // 森林绿
      new THREE.Color(0x168757), // 翠绿
      new THREE.Color(0x1fa368), // 亮枝绿
    ];

    const treeBottomY = 0.85;
    const treeHeight = 8.45;
    const maxRadius = 3.45;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      // 按圆锥表面+次表层分布，形成 9 层松枝波浪轮廓
      const hNorm = Math.pow(Math.random(), 0.76);
      const y = treeBottomY + hNorm * treeHeight;
      const layerWave = 1.0 + 0.16 * Math.sin(hNorm * Math.PI * 16.0);
      const coneR = (1.0 - hNorm) * maxRadius * layerWave;
      // 集中在树冠外层 0.45~1.05 区间，保证轮廓饱满且内部不浪费
      const r = coneR * (0.42 + Math.random() * 0.62);
      const angle = i * 2.39996 + (Math.random() - 0.5) * 0.35;

      const treePos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);

      // 朝向外侧并略微下垂，模拟真实松枝朝向
      dummy.position.copy(treePos);
      dummy.lookAt(Math.cos(angle) * (r + 2.0), y - 0.45, Math.sin(angle) * (r + 2.0));
      dummy.rotateX(Math.PI * 0.5);
      dummy.rotateZ(Math.random() * Math.PI * 2);

      // 绽放后飞散到更宽阔的外围星海，避免遮挡礼盒与相框
      const bloomAngle = angle + (Math.random() - 0.5) * 1.6;
      const bloomDist = 8.0 + Math.random() * 10.5;
      const bloomY = 1.2 + Math.random() * 10.5;
      const bloomPos = new THREE.Vector3(
        Math.cos(bloomAngle) * bloomDist,
        bloomY,
        Math.sin(bloomAngle) * bloomDist
      );

      const scale = (0.75 + Math.random() * 0.65) * (1.12 - hNorm * 0.32);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      this.needleMesh.setMatrixAt(i, dummy.matrix);

      // 树冠外侧和上层略亮，内侧略深，营造自然立体阴影
      const col = palette[i % palette.length].clone();
      const radialShade = 0.72 + (r / Math.max(0.2, coneR)) * 0.38;
      col.multiplyScalar(radialShade);
      this.needleMesh.setColorAt(i, col);

      this.needleData.push({
        treePos,
        bloomPos,
        treeQuat: dummy.quaternion.clone(),
        rotAxis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
        rotSpeed: 0.6 + Math.random() * 1.4,
        scale,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.needleMesh.instanceMatrix.needsUpdate = true;
    if (this.needleMesh.instanceColor) this.needleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.needleMesh);
  }

  private buildTreeParticles(): void {
    const garlandCount = 1500;
    const bulbParticleCount = 650;
    const stardustCount = 750;
    const totalCount = garlandCount + bulbParticleCount + stardustCount;

    const positions = new Float32Array(totalCount * 3);
    const bloomPositions = new Float32Array(totalCount * 3);
    const colors = new Float32Array(totalCount * 3);
    const sizes = new Float32Array(totalCount);
    const phases = new Float32Array(totalCount);
    const isLight = new Float32Array(totalCount);

    const treeBottomY = 0.85;
    const treeHeight = 8.45;
    const maxRadius = 3.55;

    const accentColors = [
      new THREE.Color(0xff4d5a),
      new THREE.Color(0xffd166),
      new THREE.Color(0xfff4d2),
      new THREE.Color(0x5ce1e6),
    ];

    // 绽放时向环形星海扩散（半径 6.5~16.0），避免中心堆叠过曝
    const setBloomPos = (idx: number, radiusMin: number, radiusMax: number) => {
      const theta = Math.random() * Math.PI * 2;
      const r = radiusMin + Math.random() * (radiusMax - radiusMin);
      const y = 1.2 + Math.random() * 9.8;
      bloomPositions[idx * 3] = Math.cos(theta) * r;
      bloomPositions[idx * 3 + 1] = y;
      bloomPositions[idx * 3 + 2] = Math.sin(theta) * r;
    };

    let idx = 0;

    // 1. 螺旋暖金灯带（紧贴松枝外缘 6.5 圈盘旋上升）
    const spiralTurns = 6.5;
    for (let i = 0; i < garlandCount; i++, idx++) {
      const t = i / garlandCount;
      const y = treeBottomY + 0.12 + t * (treeHeight - 0.2);
      const layerWave = 1.0 + 0.12 * Math.sin(t * Math.PI * 16.0);
      const coneRadius = (1.0 - t) * maxRadius * layerWave + 0.14;
      const angle = t * Math.PI * 2 * spiralTurns;
      const jitter = (Math.random() - 0.5) * 0.06;

      positions[idx * 3] = Math.cos(angle) * (coneRadius + jitter);
      positions[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.05;
      positions[idx * 3 + 2] = Math.sin(angle) * (coneRadius + jitter);

      setBloomPos(idx, 5.5, 14.5);

      const warm = i % 4 === 0 ? new THREE.Color(0xfff6d6) : new THREE.Color(0xffca64);
      colors[idx * 3] = warm.r;
      colors[idx * 3 + 1] = warm.g;
      colors[idx * 3 + 2] = warm.b;

      sizes[idx] = 0.26 + Math.random() * 0.14;
      phases[idx] = t * 12.0 + Math.random();
      isLight[idx] = 1.0;
    }

    // 2. 树身彩色灯珠点缀
    for (let i = 0; i < bulbParticleCount; i++, idx++) {
      const hNorm = Math.random() * 0.94;
      const y = treeBottomY + hNorm * treeHeight;
      const coneRadius = (1.0 - hNorm) * maxRadius * (0.9 + Math.random() * 0.14);
      const angle = Math.random() * Math.PI * 2;

      positions[idx * 3] = Math.cos(angle) * coneRadius;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = Math.sin(angle) * coneRadius;

      setBloomPos(idx, 6.2, 15.5);

      const c = accentColors[i % accentColors.length];
      colors[idx * 3] = c.r;
      colors[idx * 3 + 1] = c.g;
      colors[idx * 3 + 2] = c.b;

      sizes[idx] = 0.30 + Math.random() * 0.16;
      phases[idx] = Math.random() * Math.PI * 2;
      isLight[idx] = 1.0;
    }

    // 3. 树周微光星尘
    for (let i = 0; i < stardustCount; i++, idx++) {
      const hNorm = Math.random();
      const y = treeBottomY + hNorm * treeHeight;
      const coneRadius = (1.0 - hNorm) * maxRadius * (0.65 + Math.random() * 0.45);
      const angle = Math.random() * Math.PI * 2;

      positions[idx * 3] = Math.cos(angle) * coneRadius;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = Math.sin(angle) * coneRadius;

      setBloomPos(idx, 5.8, 16.0);

      const dustCol = i % 2 === 0 ? new THREE.Color(0x6ee7b7) : new THREE.Color(0xfde68a);
      colors[idx * 3] = dustCol.r;
      colors[idx * 3 + 1] = dustCol.g;
      colors[idx * 3 + 2] = dustCol.b;

      sizes[idx] = 0.18 + Math.random() * 0.14;
      phases[idx] = Math.random() * Math.PI * 2;
      isLight[idx] = 0.4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aBloomPos', new THREE.BufferAttribute(bloomPositions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aIsLight', new THREE.BufferAttribute(isLight, 1));

    this.treeUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: TREE_PARTICLE_VERTEX,
      fragmentShader: TREE_PARTICLE_FRAGMENT,
      uniforms: this.treeUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
  }

  private buildTopStar(): void {
    this.topStarGroup = new THREE.Group();
    this.topStarGroup.position.set(0, 9.75, 0);

    // 绘制五角星路径
    const shape = new THREE.Shape();
    const outerR = 0.62;
    const innerR = 0.27;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    starGeo.center();

    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffe484,
      emissive: 0xffc13b,
      emissiveIntensity: 1.25,
      roughness: 0.25,
      metalness: 0.7,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    this.topStarGroup.add(starMesh);

    const spriteMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffdf80,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowSprite = new THREE.Sprite(spriteMat);
    glowSprite.scale.set(2.1, 2.1, 1);
    this.topStarGroup.add(glowSprite);

    this.scene.add(this.topStarGroup);
  }

  private buildOrnaments(): void {
    const ornamentPalette = [0xe63946, 0xffd166, 0xf8f9fa, 0x2ec4b6, 0xff7b54];
    const sphereGeo = new THREE.SphereGeometry(0.26, 24, 24);
    const capGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.85, roughness: 0.2 });

    const count = 18;
    for (let i = 0; i < count; i++) {
      const hNorm = 0.12 + (i / count) * 0.74;
      const y = 0.85 + hNorm * 8.1;
      const coneR = (1.0 - hNorm) * 3.35 + 0.14;
      const angle = i * 2.39996; // 黄金角分布，避免重叠

      const group = new THREE.Group();
      const color = ornamentPalette[i % ornamentPalette.length];
      const ballMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.18,
        metalness: 0.72,
        emissive: color,
        emissiveIntensity: 0.22,
      });
      const ball = new THREE.Mesh(sphereGeo, ballMat);
      group.add(ball);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.26;
      group.add(cap);

      const treePos = new THREE.Vector3(Math.cos(angle) * coneR, y, Math.sin(angle) * coneR);
      const bloomDist = 6.0 + (i % 4) * 1.9;
      const bloomAngle = angle + (i % 2 === 0 ? 0.6 : -0.6);
      const bloomPos = new THREE.Vector3(
        Math.cos(bloomAngle) * bloomDist,
        2.4 + (i / count) * 7.2,
        Math.sin(bloomAngle) * bloomDist
      );

      group.position.copy(treePos);
      const baseScale = 0.85 + (i % 3) * 0.22;
      group.scale.setScalar(baseScale);
      this.scene.add(group);

      this.ornaments.push({
        mesh: group,
        treePos,
        bloomPos,
        treeRot: new THREE.Euler(0, angle, 0),
        rotSpeed: new THREE.Vector3(0.4 + Math.random() * 0.5, 0.7 + Math.random() * 0.6, 0.2),
        floatPhase: Math.random() * Math.PI * 2,
        baseScale,
      });
    }
  }

  private buildMemoryFrames(memories: MemoryItem[]): void {
    const frameOuterGeo = new THREE.BoxGeometry(1.36, 1.36, 0.08);
    // 降低金色边框自发光，避免边框泛白刺眼遮挡图片
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xd4af6a,
      emissive: 0x8a6d3b,
      emissiveIntensity: 0.14,
      metalness: 0.65,
      roughness: 0.32,
    });
    const pictureGeo = new THREE.PlaneGeometry(1.16, 1.16);

    memories.forEach((mem, i) => {
      const group = new THREE.Group();

      const border = new THREE.Mesh(frameOuterGeo, frameMat);
      border.userData = { type: 'memory', memoryId: mem.id };
      group.add(border);

      const tex = createPresetMemoryTexture(mem.presetStyle);
      // 柔和的画面亮度，不触发 Bloom 过曝，保持画面细节清晰耐看
      const picMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xdce6f2 });
      const picFront = new THREE.Mesh(pictureGeo, picMat);
      picFront.position.z = 0.045;
      picFront.userData = { type: 'memory', memoryId: mem.id };
      group.add(picFront);

      const picBack = new THREE.Mesh(pictureGeo, picMat);
      picBack.position.z = -0.045;
      picBack.rotation.y = Math.PI;
      picBack.userData = { type: 'memory', memoryId: mem.id };
      group.add(picBack);

      // 环绕圣诞树错落悬浮
      const angle = (i / memories.length) * Math.PI * 2 + 0.35;
      const dist = 4.35 + (i % 2) * 1.1;
      const y = 2.6 + (i % 3) * 1.65;
      const treePos = new THREE.Vector3(Math.cos(angle) * dist, y, Math.sin(angle) * dist);

      const bloomDist = 7.2 + (i % 2) * 2.2;
      const bloomPos = new THREE.Vector3(
        Math.cos(angle + 0.5) * bloomDist,
        3.2 + (i % 3) * 2.0,
        Math.sin(angle + 0.5) * bloomDist
      );

      group.position.copy(treePos);
      group.lookAt(0, y, 0);
      group.rotateY(Math.PI);

      this.scene.add(group);
      this.interactiveMeshes.push(border, picFront, picBack);

      this.memoryFrames.push({
        mesh: group,
        treePos,
        bloomPos,
        treeRot: group.rotation.clone(),
        rotSpeed: new THREE.Vector3(0.15, 0.35, 0.1),
        floatPhase: i * 1.1,
        baseScale: 1,
        memoryId: mem.id,
        pictureMat: picMat,
      });
    });
  }

  private buildGiftBoxes(): void {
    const giftStyles = [
      { box: 0x0f8b67, ribbon: 0xffd166 }, // 祖母绿 + 金丝带
      { box: 0xd62839, ribbon: 0xffd166 }, // 圣诞红 + 金丝带
      { box: 0xf1f5f9, ribbon: 0xe63946 }, // 纯白 + 红丝带
      { box: 0xd62839, ribbon: 0xf8f9fa }, // 圣诞红 + 白丝带
    ];

    const count = 14;
    for (let i = 0; i < count; i++) {
      const style = giftStyles[i % giftStyles.length];
      const w = 0.65 + (i % 3) * 0.24;
      const h = 0.55 + ((i + 1) % 3) * 0.2;
      const d = 0.65 + ((i + 2) % 3) * 0.22;

      const group = new THREE.Group();

      const boxMat = new THREE.MeshStandardMaterial({
        color: style.box,
        roughness: 0.4,
        metalness: 0.15,
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: style.ribbon,
        roughness: 0.25,
        metalness: 0.6,
        emissive: style.ribbon,
        emissiveIntensity: 0.15,
      });

      const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
      boxMesh.userData = { type: 'gift', giftIndex: i };
      group.add(boxMesh);

      // 十字丝带
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, d * 0.18), ribbonMat);
      rib1.userData = { type: 'gift', giftIndex: i };
      group.add(rib1);

      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.18, h + 0.03, d + 0.03), ribbonMat);
      rib2.userData = { type: 'gift', giftIndex: i };
      group.add(rib2);

      // 顶部蝴蝶结圆环
      const bowGeo = new THREE.TorusGeometry(w * 0.15, 0.035, 8, 16);
      const bow1 = new THREE.Mesh(bowGeo, ribbonMat);
      bow1.position.set(w * 0.1, h * 0.5 + 0.04, 0);
      bow1.rotation.z = -0.35;
      group.add(bow1);

      const bow2 = new THREE.Mesh(bowGeo, ribbonMat);
      bow2.position.set(-w * 0.1, h * 0.5 + 0.04, 0);
      bow2.rotation.z = 0.35;
      group.add(bow2);

      // 地面围绕树底散落摆放
      const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.18;
      const dist = 2.1 + (i % 4) * 0.72;
      const treePos = new THREE.Vector3(Math.cos(angle) * dist, h * 0.5, Math.sin(angle) * dist);

      // 绽放时向空中飞散漂浮（高度还原图2）
      const bloomDist = 4.2 + (i % 4) * 1.6;
      const bloomAngle = angle + 0.4;
      const bloomPos = new THREE.Vector3(
        Math.cos(bloomAngle) * bloomDist,
        2.2 + ((i * 1.7) % 6.8),
        Math.sin(bloomAngle) * bloomDist
      );

      const treeRot = new THREE.Euler(0, angle + i * 0.5, 0);
      group.position.copy(treePos);
      group.rotation.copy(treeRot);

      this.scene.add(group);
      this.interactiveMeshes.push(boxMesh, rib1, rib2);

      this.giftBoxes.push({
        mesh: group,
        treePos,
        bloomPos,
        treeRot,
        rotSpeed: new THREE.Vector3(0.45 + (i % 3) * 0.2, 0.65, 0.35),
        floatPhase: i * 0.75,
        baseScale: 1,
      });
    }
  }

  private buildSnowfall(): void {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    this.snowVelocities = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
      this.snowVelocities[i] = 0.7 + Math.random() * 1.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      map: this.glowTexture,
      color: 0xeaf6ff,
      size: 0.26,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.snowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.snowPoints);
  }

  public setBloomed(bloomed: boolean): void {
    this.targetMorph = bloomed ? 1 : 0;
  }

  public setTheme(theme: AuroraTheme): void {
    const cfg = THEME_CONFIGS[theme];
    this.skyUniforms.uTopColor.value.setHex(cfg.topColor);
    this.skyUniforms.uHorizonColor.value.setHex(cfg.horizonColor);
    this.skyUniforms.uAuroraColor1.value.setHex(cfg.aurora1);
    this.skyUniforms.uAuroraColor2.value.setHex(cfg.aurora2);
    this.groundGlowUniforms.uGlowColor.value.setHex(cfg.groundGlow);
  }

  public updateMemoryTexture(memoryId: string, imageUrl: string): void {
    const target = this.memoryFrames.find((f) => f.memoryId === memoryId);
    if (!target) return;
    const loader = new THREE.TextureLoader();
    loader.load(imageUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      target.pictureMat.map = tex;
      target.pictureMat.needsUpdate = true;
    });
  }

  public launchWishStar(): void {
    const group = new THREE.Group();
    const headMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffe484,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const head = new THREE.Sprite(headMat);
    head.scale.set(1.6, 1.6, 1);
    group.add(head);

    const side = Math.random() > 0.5 ? 1 : -1;
    const start = new THREE.Vector3(side * (10 + Math.random() * 4), 1.5 + Math.random() * 2, 8);
    const control = new THREE.Vector3(side * 3, 9.5, -2);
    const end = new THREE.Vector3(0, 9.75 + this.currentMorph * 1.4, 0);

    group.position.copy(start);
    this.scene.add(group);

    this.shootingStars.push({
      group,
      start,
      control,
      end,
      progress: 0,
      speed: 0.55,
    });
  }

  public resetCamera(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.applyResponsiveCamera(width, height, true);
    this.controls.target.set(0, 4.4, 0);
    this.controls.update();
  }

  private applyResponsiveCamera(width: number, height: number, resetPos: boolean): void {
    const aspect = width / Math.max(1, height);
    this.camera.aspect = aspect;
    // 竖屏手机自动增大 FOV 与距离，完整容纳圣诞树与地面礼盒
    const isPortrait = aspect < 0.85;
    this.camera.fov = isPortrait ? 58 : 48;
    this.camera.updateProjectionMatrix();

    if (resetPos) {
      const isShortLandscape = height < 540 && aspect > 1.3;
      const zDist = isPortrait ? 21.5 : isShortLandscape ? 17.6 : aspect < 1.25 ? 18.5 : 15.8;
      this.camera.position.set(0, isPortrait ? 5.8 : 5.0, zDist);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleOrientationChange);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
  }

  private handleOrientationChange = (): void => {
    window.setTimeout(() => this.handleResize(), 120);
  };

  private handleResize = (): void => {
    if (this.isDisposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.applyResponsiveCamera(width, height, false);
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
    this.treeUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    // 仅在点击而非拖拽旋转时触发射线检测
    if (moveDist > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.type === 'memory' && data.memoryId) {
        this.callbacks.onSelectMemory(data.memoryId as string);
      } else if (data.type === 'gift' && typeof data.giftIndex === 'number') {
        this.callbacks.onSelectGift(data.giftIndex as number);
      }
    }
  };

  private animate = (): void => {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // 平滑过渡粒子绽放进度
    this.currentMorph += (this.targetMorph - this.currentMorph) * Math.min(1, delta * 3.0);
    const ease =
      this.currentMorph < 0.5
        ? 4 * this.currentMorph * this.currentMorph * this.currentMorph
        : 1 - Math.pow(-2 * this.currentMorph + 2, 3) / 2;

    this.skyUniforms.uTime.value = elapsed;
    this.treeUniforms.uTime.value = elapsed;
    this.treeUniforms.uMorph.value = this.currentMorph;
    this.groundGlowUniforms.uTime.value = elapsed;
    this.groundGlowUniforms.uMorph.value = this.currentMorph;

    // 树干在绽放时逐渐淡出
    const trunkMat = this.trunkMesh.material as THREE.MeshStandardMaterial;
    trunkMat.opacity = Math.max(0.08, 1.0 - ease * 0.88);
    this.trunkMesh.scale.setScalar(1.0 - ease * 0.35);

    // 树顶星旋转与升腾
    this.topStarGroup.position.y = 9.75 + ease * 1.45 + Math.sin(elapsed * 2.0) * 0.08;
    this.topStarGroup.rotation.y = elapsed * (0.65 + ease * 1.4);

    // 3D 松叶簇位置与旋转插值（只在 morph 变化或处于绽放态时更新，保证静谧态性能极高）
    if (ease > 0.001 || Math.abs(this.targetMorph - this.currentMorph) > 0.001) {
      const dummy = this.needleDummy;
      const rotQuat = new THREE.Quaternion();
      for (let i = 0; i < this.needleData.length; i++) {
        const nd = this.needleData[i];
        dummy.position.lerpVectors(nd.treePos, nd.bloomPos, ease);
        if (ease > 0.01) {
          dummy.position.y += Math.sin(elapsed * 1.1 + nd.phase) * 0.25 * ease;
          rotQuat.setFromAxisAngle(nd.rotAxis, elapsed * nd.rotSpeed * ease);
          dummy.quaternion.copy(nd.treeQuat).multiply(rotQuat);
        } else {
          dummy.quaternion.copy(nd.treeQuat);
        }
        dummy.scale.setScalar(nd.scale * (1.0 - ease * 0.62));
        dummy.updateMatrix();
        this.needleMesh.setMatrixAt(i, dummy.matrix);
      }
      this.needleMesh.instanceMatrix.needsUpdate = true;
    }

    // 彩球挂饰插值与失重旋转
    for (const item of this.ornaments) {
      item.mesh.position.lerpVectors(item.treePos, item.bloomPos, ease);
      if (ease > 0.02) {
        item.mesh.position.y += Math.sin(elapsed * 1.4 + item.floatPhase) * 0.28 * ease;
        item.mesh.rotation.x += item.rotSpeed.x * delta * ease;
        item.mesh.rotation.y += item.rotSpeed.y * delta * ease;
      } else {
        item.mesh.rotation.copy(item.treeRot);
      }
      item.mesh.scale.setScalar(item.baseScale * (1.0 + ease * 0.22));
    }

    // 礼盒插值与飞散旋转
    for (const gift of this.giftBoxes) {
      gift.mesh.position.lerpVectors(gift.treePos, gift.bloomPos, ease);
      if (ease > 0.02) {
        gift.mesh.position.y += Math.sin(elapsed * 1.2 + gift.floatPhase) * 0.35 * ease;
        gift.mesh.rotation.x = gift.treeRot.x + elapsed * gift.rotSpeed.x * ease;
        gift.mesh.rotation.y = gift.treeRot.y + elapsed * gift.rotSpeed.y * ease;
        gift.mesh.rotation.z = gift.treeRot.z + elapsed * gift.rotSpeed.z * ease;
      } else {
        gift.mesh.rotation.copy(gift.treeRot);
      }
    }

    // 回忆相框悬浮与环绕
    for (const frame of this.memoryFrames) {
      frame.mesh.position.lerpVectors(frame.treePos, frame.bloomPos, ease);
      frame.mesh.position.y += Math.sin(elapsed * 1.1 + frame.floatPhase) * (0.1 + ease * 0.25);
      if (ease > 0.05) {
        frame.mesh.rotation.y = frame.treeRot.y + Math.sin(elapsed * 0.5 + frame.floatPhase) * 0.45 * ease;
      } else {
        frame.mesh.rotation.copy(frame.treeRot);
      }
    }

    // 漫天飘雪
    const snowAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const snowArr = snowAttr.array as Float32Array;
    for (let i = 0; i < this.snowVelocities.length; i++) {
      snowArr[i * 3 + 1] -= this.snowVelocities[i] * delta;
      snowArr[i * 3] += Math.sin(elapsed * 0.8 + i) * 0.008;
      if (snowArr[i * 3 + 1] < 0) {
        snowArr[i * 3 + 1] = 24;
        snowArr[i * 3] = (Math.random() - 0.5) * 44;
      }
    }
    snowAttr.needsUpdate = true;

    // 许愿流星飞行
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const star = this.shootingStars[i];
      star.progress += delta * star.speed;
      if (star.progress >= 1) {
        this.scene.remove(star.group);
        this.shootingStars.splice(i, 1);
      } else {
        const t = star.progress;
        const oneMinusT = 1 - t;
        star.group.position
          .copy(star.start)
          .multiplyScalar(oneMinusT * oneMinusT)
          .addScaledVector(star.control, 2 * oneMinusT * t)
          .addScaledVector(star.end, t * t);
      }
    }

    this.controls.update();
    this.composer.render();
  };

  public dispose(): void {
    this.isDisposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleOrientationChange);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
