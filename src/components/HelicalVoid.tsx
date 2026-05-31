import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

class HelicalVoidApp {
  container: HTMLDivElement;
  config: {
    particleCount: number;
    stepCount: number;
    rotationSpeed: number;
    verticalSpacing: number;
    radius: number;
    bgColor: number;
  };
  time: number;
  scrollY: number;
  targetScrollY: number;
  cameraAngleOffset: number;
  cameraHeightOffset: number;
  introProgress: number;
  raycaster: THREE.Raycaster;
  mouse: THREE.Vector2;
  lastMouse: THREE.Vector2;       // ③ track if mouse actually moved
  mouseDirty: boolean;            // ③ only raycast when needed
  renderer!: THREE.WebGLRenderer;
  camera!: THREE.PerspectiveCamera;
  scene!: THREE.Scene;
  dirLight!: THREE.DirectionalLight;
  spotLight!: THREE.SpotLight;
  particleMaterial!: THREE.PointsMaterial;
  stepMaterial!: THREE.MeshStandardMaterial;
  helixGroup!: THREE.Group;
  instancedSteps!: THREE.InstancedMesh; // ④ instanced mesh
  avatarGroup!: THREE.Group;
  avatarVelocity!: THREE.Vector3;
  particleSystem!: THREE.Points;
  clock: THREE.Clock;
  disposed: boolean;
  animFrameId: number;            // ⑥ for cancellation
  // ② Pre-allocated reusable vectors — zero GC per frame
  private _targetPos: THREE.Vector3;
  private _zeroVec: THREE.Vector3;
  private _dummy: THREE.Object3D; // ④ for instanced matrix updates

  constructor(container: HTMLDivElement) {
    this.container = container;
    this.config = {
      particleCount: 400,
      stepCount: 44,
      rotationSpeed: 0.15,
      verticalSpacing: 0.65,
      radius: 5,
      bgColor: 0x080808,
    };

    this.time = 0;
    this.scrollY = 0;
    this.targetScrollY = 0;
    this.cameraAngleOffset = 0;
    this.cameraHeightOffset = 0;
    this.introProgress = 0;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-10, -10);
    this.lastMouse = new THREE.Vector2(-10, -10); // ③
    this.mouseDirty = false;                       // ③
    this.clock = new THREE.Clock();
    this.disposed = false;
    this.animFrameId = 0;
    // ② Pre-allocate reusable objects
    this._targetPos = new THREE.Vector3();
    this._zeroVec = new THREE.Vector3();
    this._dummy = new THREE.Object3D();

    this.setupRenderer();
    this.setupCamera();
    this.setupScene();
    this.setupLights();
    this.setupMaterials();
    this.buildHelix();
    this.buildAvatar();
    this.buildParticles();
    this.bindEvents();
    this.introAnimation();
    this.loop();
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    this.renderer.setClearColor(this.config.bgColor);
    this.container.appendChild(this.renderer.domElement);
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      150
    );
    this.camera.position.set(15, 5, 15);
    this.camera.lookAt(0, 4, 0);
  }

  setupScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.config.bgColor, 0.035);
    this.scene.background = new THREE.Color(this.config.bgColor);
  }

  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.dirLight.position.set(-5, 20, -5);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.camera.near = 0.1;
    this.dirLight.shadow.camera.far = 50;
    this.dirLight.shadow.camera.left = -20;
    this.dirLight.shadow.camera.right = 20;
    this.dirLight.shadow.camera.top = 20;
    this.dirLight.shadow.camera.bottom = -20;
    // ① Reduced from 2048 — still sharp, half the VRAM
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.scene.add(this.dirLight);

    this.spotLight = new THREE.SpotLight(0x4353ff, 20);
    this.spotLight.position.set(0, 15, 0);
    this.spotLight.target.position.set(0, 0, 0);
    this.spotLight.angle = Math.PI / 4;
    this.spotLight.penumbra = 0.5;
    this.spotLight.decay = 1.5;
    this.spotLight.distance = 60;
    // ① SpotLight shadow not needed — saves a second shadow pass
    this.spotLight.castShadow = false;
    this.scene.add(this.spotLight);
    this.scene.add(this.spotLight.target);
  }

  setupMaterials() {
    this.particleMaterial = new THREE.PointsMaterial({
      color: 0xe5e5e5,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.stepMaterial = new THREE.MeshStandardMaterial({
      color: 0x222222,
      metalness: 0.6,
      roughness: 0.4,
    });
  }

  buildHelix() {
    this.helixGroup = new THREE.Group();
    const stepShape = new THREE.Shape();
    stepShape.moveTo(-1.2, -0.15);
    stepShape.lineTo(1.2, -0.15);
    stepShape.lineTo(1.0, 0.15);
    stepShape.lineTo(-1.0, 0.15);
    stepShape.lineTo(-1.2, -0.15);

    const stepGeom = new THREE.ExtrudeGeometry(stepShape, {
      steps: 1,
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });

    // ④ InstancedMesh: 1 draw call for all 44 steps instead of 44
    this.instancedSteps = new THREE.InstancedMesh(
      stepGeom,
      this.stepMaterial,
      this.config.stepCount
    );
    this.instancedSteps.castShadow = true;
    this.instancedSteps.receiveShadow = true;

    for (let i = 0; i < this.config.stepCount; i++) {
      const y = i * this.config.verticalSpacing;
      const angle = i * this.config.rotationSpeed;
      const x = Math.cos(angle) * this.config.radius;
      const z = Math.sin(angle) * this.config.radius;

      this._dummy.position.set(x, y, z);
      this._dummy.rotation.y = -angle;
      this._dummy.updateMatrix();
      this.instancedSteps.setMatrixAt(i, this._dummy.matrix);
    }

    this.instancedSteps.instanceMatrix.needsUpdate = true;
    this.helixGroup.add(this.instancedSteps);
    this.scene.add(this.helixGroup);
  }

  buildAvatar() {
    this.avatarGroup = new THREE.Group();

    const glowMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 3.0,
    });

    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.5, 16),
      glowMaterial
    );
    sphere.castShadow = true;

    this.avatarGroup.add(sphere);

    const pointLight = new THREE.PointLight(0xffffff, 5, 15);
    pointLight.position.set(0, 0, 0);
    this.avatarGroup.add(pointLight);

    this.scene.add(this.avatarGroup);
    this.avatarGroup.position.set(this.config.radius, -0.5, 0);
    this.avatarVelocity = new THREE.Vector3(0, 0, 0);
  }

  buildParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.config.particleCount * 3);

    for (let i = 0; i < this.config.particleCount; i++) {
      const t = Math.random() * this.config.stepCount;
      const angle = t * this.config.rotationSpeed;
      const radius = this.config.radius + (Math.random() - 0.5) * 3;
      const x = Math.cos(angle) * radius;
      const y = t * this.config.verticalSpacing + (Math.random() - 0.5) * 1.5;
      const z = Math.sin(angle) * radius;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleSystem = new THREE.Points(geometry, this.particleMaterial);
    this.particleSystem.position.y = -10;
    this.scene.add(this.particleSystem);
  }

  bindEvents() {
    this.onResize = this.onResize.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onClick = this.onClick.bind(this);
    this.onVisibilityChange = this.onVisibilityChange.bind(this); // ⑥

    window.addEventListener('resize', this.onResize);
    this.container.addEventListener('mousemove', this.onMouseMove);
    this.container.addEventListener('wheel', this.onWheel, { passive: false });
    this.container.addEventListener('click', this.onClick);
    document.addEventListener('visibilitychange', this.onVisibilityChange); // ⑥
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  onMouseMove(e: MouseEvent) {
    const x = (e.clientX / this.container.clientWidth) * 2 - 1;
    const y = -(e.clientY / this.container.clientHeight) * 2 + 1;
    // ③ Only mark dirty if mouse actually moved meaningfully
    if (Math.abs(x - this.lastMouse.x) > 0.001 || Math.abs(y - this.lastMouse.y) > 0.001) {
      this.mouse.set(x, y);
      this.lastMouse.set(x, y);
      this.mouseDirty = true;
    }
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();
    this.targetScrollY += e.deltaY * 0.005;
    this.targetScrollY = Math.max(-5, Math.min(this.targetScrollY, 35));
  }

  onClick() {
    if (this.introProgress > 0.5) {
      const direction = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        1,
        (Math.random() - 0.5) * 2
      ).normalize();
      this.avatarVelocity.add(direction.multiplyScalar(0.3));
    }
  }

  // ⑥ Pause rendering when tab is hidden
  onVisibilityChange() {
    if (document.hidden) {
      this.clock.stop();
    } else {
      this.clock.start();
      if (!this.disposed) this.loop();
    }
  }

  introAnimation() {
    gsap.to(this, {
      introProgress: 1,
      duration: 4.0,
      ease: 'expo.out',
      onUpdate: () => {
        const p = this.introProgress;
        this.camera.position.y = THREE.MathUtils.lerp(-8, 5, p);
        this.camera.lookAt(
          0,
          THREE.MathUtils.lerp(-5, 4, p),
          0
        );
      },
    });
  }

  updateAvatar(_dt: number) {
    this.scrollY += (this.targetScrollY - this.scrollY) * 0.08;

    if (this.introProgress < 1) return;

    const stepIndex = Math.max(0, this.scrollY);
    const currentAngle = stepIndex * this.config.rotationSpeed + this.cameraAngleOffset;
    const currentHeight = stepIndex * this.config.verticalSpacing + this.cameraHeightOffset;

    const targetX = Math.cos(currentAngle) * this.config.radius;
    const targetZ = Math.sin(currentAngle) * this.config.radius;

    // ② Reuse pre-allocated vector — no GC
    this._targetPos.set(targetX, currentHeight, targetZ);
    this.avatarGroup.position.lerp(this._targetPos, 0.1);
    this.avatarGroup.position.add(this.avatarVelocity);
    // ② Reuse pre-allocated zero vector
    this.avatarVelocity.lerp(this._zeroVec, 0.05);

    const finalAngle = Math.atan2(
      this.avatarGroup.position.z,
      this.avatarGroup.position.x
    );
    this.avatarGroup.rotation.y = -finalAngle + Math.PI / 2;

    this.camera.position.x =
      this.avatarGroup.position.x - Math.cos(finalAngle) * 6;
    this.camera.position.y = this.avatarGroup.position.y + 3.5;
    this.camera.position.z =
      this.avatarGroup.position.z - Math.sin(finalAngle) * 6;
    this.camera.lookAt(
      this.avatarGroup.position.x,
      this.avatarGroup.position.y + 1.5,
      this.avatarGroup.position.z
    );
  }

  updateParticles() {
    const positions = this.particleSystem.geometry.attributes.position
      .array as Float32Array;

    for (let i = 0; i < this.config.particleCount; i++) {
      const iy = i * 3 + 1;
      positions[iy] += 0.005;
      if (positions[iy] > 30) positions[iy] = -10;
    }

    this.particleSystem.geometry.attributes.position.needsUpdate = true;
  }

  loop() {
    if (this.disposed || document.hidden) return; // ⑥ skip if hidden
    this.animFrameId = requestAnimationFrame(() => this.loop());

    const dt = this.clock.getDelta();
    this.time += dt;

    this.updateAvatar(dt);
    this.updateParticles();

    // ③ Only raycast when mouse has actually moved
    if (this.mouseDirty) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.avatarGroup.children);
      document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
      this.mouseDirty = false;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animFrameId); // ⑥ clean cancel
    window.removeEventListener('resize', this.onResize);
    this.container.removeEventListener('mousemove', this.onMouseMove);
    this.container.removeEventListener('wheel', this.onWheel);
    this.container.removeEventListener('click', this.onClick);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.dispose();
    this.scene.clear();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}

export default function HelicalVoid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HelicalVoidApp | null>(null);

  useEffect(() => {
    if (!containerRef.current || appRef.current) return;
    appRef.current = new HelicalVoidApp(containerRef.current);
    return () => {
      if (appRef.current) {
        appRef.current.dispose();
        appRef.current = null;
      }
    };
  }, []);

  return (
    <section
      id="hero"
      className="helical-void-root relative w-full"
      style={{ height: '100vh' }}
    >
      <div ref={containerRef} className="scene-container" />
      <div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
        style={{ mixBlendMode: 'difference' }}
      >
        <h1
          className="text-center text-[#e5e5e5] font-light leading-[1.05] tracking-[-2.88px] px-4"
          style={{ fontSize: 'clamp(40px, 8vw, 96px)' }}
        >
          CRAFTING DIGITAL
          <br />
          REALITIES
        </h1>
        <p className="mt-6 text-base text-[#999999] font-light tracking-wide max-w-md text-center">
          Digital experiences for brands that deserve to be remembered.
        </p>
      </div>
      <div className="absolute bottom-8 left-8 z-10 pointer-events-none">
        <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal">
          [ SCROLL ]
        </span>
        <div className="w-[1px] h-12 bg-[#3A3A3A] mt-2 animate-pulse" />
      </div>
      <div className="absolute bottom-8 right-8 z-10 pointer-events-none text-right">
        <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal">
          Selected work (03)
        </span>
      </div>
    </section>
  );
}