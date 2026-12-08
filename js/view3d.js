import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const MODEL_META = {
  villa: {
    title: "Signature Villa",
    copy: "4 BHK · 4,800 sq.ft · Private garden & pool",
    price: "₹12,50,00,000",
    floors: ["Garden", "Ground", "First", "Terrace"],
  },
  tower: {
    title: "Skyline Residence",
    copy: "3 BHK · Floor plate with city views",
    price: "₹4,50,00,000",
    floors: ["Lobby", "L2", "L3", "L4", "L5", "Penthouse"],
  },
  office: {
    title: "Ashok Nagar Office",
    copy: "1,324 sq.ft · Ready commercial workspace",
    price: "₹1,20,00,000",
    floors: ["Reception", "Workspace", "Meeting", "Roof"],
  },
};

const brick = 0x921c1f;
const warmWhite = 0xf4efe8;
const slate = 0x2c3344;
const glass = 0x9eb7d1;

class PropertyViewer3D {
  constructor() {
    this.shell = document.getElementById("view3dShell");
    this.stage = document.getElementById("view3dStage");
    this.canvas = document.getElementById("view3dCanvas");
    this.loading = document.getElementById("view3dLoading");
    this.floorsEl = document.getElementById("view3dFloors");
    this.metaEl = document.getElementById("view3dMeta");
    this.modal = document.getElementById("view3dModal");
    this.modalBody = document.getElementById("view3dModalBody");
    this.autoRotateBtn = document.getElementById("toggleAutoRotate");
    this.dayNightBtn = document.getElementById("toggleDayNight");
    this.resetBtn = document.getElementById("reset3dCamera");
    this.expandBtn = document.getElementById("expand3dBtn");
    this.closeModalBtn = document.getElementById("close3dModal");

    if (!this.stage || !this.canvas) return;

    this.modelKey = "villa";
    this.isNight = false;
    this.floorIndex = 0;
    this.floorMeshes = [];
    this.ready = false;
    this.raf = 0;

    this.initScene();
    this.bindUI();
    this.observeVisibility();
    this.setModel("villa");
    this.onResize();
    window.addEventListener("resize", () => this.onResize());
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x1a1c22, 28, 70);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.camera.position.set(16, 11, 18);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.7;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 40;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.set(0, 3.2, 0);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(this.ambient);

    this.sun = new THREE.DirectionalLight(0xfff2df, 1.35);
    this.sun.position.set(10, 16, 8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 60;
    this.sun.shadow.camera.left = -18;
    this.sun.shadow.camera.right = 18;
    this.sun.shadow.camera.top = 18;
    this.sun.shadow.camera.bottom = -18;
    this.scene.add(this.sun);

    this.fill = new THREE.DirectionalLight(0x8ea4c8, 0.35);
    this.fill.position.set(-8, 6, -6);
    this.scene.add(this.fill);

    this.accent = new THREE.PointLight(brick, 0.55, 40);
    this.accent.position.set(0, 4, 6);
    this.scene.add(this.accent);

    this.ground = new THREE.Mesh(
      new THREE.CircleGeometry(22, 64),
      new THREE.MeshStandardMaterial({ color: 0x2a303b, roughness: 0.95, metalness: 0.05 })
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    const grid = new THREE.GridHelper(24, 24, 0x3a4252, 0x2f3542);
    grid.position.y = 0.01;
    this.scene.add(grid);

    this.modelRoot = new THREE.Group();
    this.scene.add(this.modelRoot);

    this.clock = new THREE.Clock();
    this.hideLoading();
    this.ready = true;
    this.start();
  }

  hideLoading() {
    if (!this.loading) return;
    this.loading.classList.add("is-done");
  }

  clearModel() {
    [...this.modelRoot.children].forEach((child) => {
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      this.modelRoot.remove(child);
    });
    this.floorMeshes = [];
  }

  mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.65,
      metalness: opts.metalness ?? 0.08,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
    });
  }

  box(w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  buildVilla() {
    const group = new THREE.Group();
    const wall = this.mat(warmWhite, { roughness: 0.82 });
    const dark = this.mat(slate, { roughness: 0.55, metalness: 0.2 });
    const accent = this.mat(brick, { roughness: 0.5 });
    const win = this.mat(glass, {
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.72,
      emissive: this.isNight ? 0xffd7a1 : 0x000000,
      emissiveIntensity: this.isNight ? 0.55 : 0,
    });

    const garden = this.box(10, 0.18, 8, this.mat(0x3f5d45), 0, 0.09, 0);
    group.add(garden);

    const pool = this.box(3.2, 0.22, 2.1, this.mat(0x4f8fb8, { roughness: 0.2, metalness: 0.4 }), -2.4, 0.2, 2.2);
    group.add(pool);

    const ground = this.box(7.2, 2.4, 5.4, wall, 0.4, 1.35, -0.2);
    ground.userData.floor = 1;
    group.add(ground);

    const first = this.box(6.2, 2.2, 4.6, wall, 0.2, 3.55, -0.35);
    first.userData.floor = 2;
    group.add(first);

    const terrace = this.box(4.4, 0.35, 3.4, dark, 0.6, 4.85, -0.5);
    terrace.userData.floor = 3;
    group.add(terrace);

    const rail = this.box(4.5, 0.55, 0.12, accent, 0.6, 5.2, 1.15);
    group.add(rail);

    [[-2.1, 1.4, 2.55], [0.3, 1.4, 2.55], [2.4, 1.4, 2.55], [-1.5, 3.5, 2.0], [1.2, 3.5, 2.0]].forEach(([x, y, z]) => {
      group.add(this.box(1.35, 1.15, 0.12, win, x, y, z));
    });

    group.add(this.box(1.1, 2.1, 0.14, dark, 2.5, 1.2, 2.55));
    group.add(this.box(2.4, 0.25, 1.8, dark, 2.8, 0.25, 2.5));

    this.floorMeshes = [
      { mesh: garden, label: "Garden" },
      { mesh: ground, label: "Ground" },
      { mesh: first, label: "First" },
      { mesh: terrace, label: "Terrace" },
    ];

    this.modelRoot.add(group);
  }

  buildTower() {
    const group = new THREE.Group();
    const body = this.mat(0xe8e4dc, { roughness: 0.7 });
    const core = this.mat(slate, { roughness: 0.45, metalness: 0.25 });
    const win = this.mat(glass, {
      roughness: 0.12,
      metalness: 0.45,
      transparent: true,
      opacity: 0.7,
      emissive: this.isNight ? 0xffe0b0 : 0x000000,
      emissiveIntensity: this.isNight ? 0.45 : 0,
    });

    const podium = this.box(7, 1.2, 5.5, core, 0, 0.6, 0);
    podium.userData.floor = 0;
    group.add(podium);

    const floors = [];
    for (let i = 0; i < 5; i += 1) {
      const y = 1.8 + i * 1.45;
      const slab = this.box(5.6, 1.25, 4.4, body, 0, y, 0);
      slab.userData.floor = i + 1;
      group.add(slab);
      group.add(this.box(5.2, 0.9, 0.1, win, 0, y, 2.25));
      group.add(this.box(0.1, 0.9, 4, win, 2.85, y, 0));
      floors.push(slab);
    }

    const penthouse = this.box(4.4, 1.1, 3.5, this.mat(brick), 0, 8.7, 0);
    penthouse.userData.floor = 6;
    group.add(penthouse);
    group.add(this.box(1.4, 1.8, 1.4, core, 0, 10, 0));

    this.floorMeshes = [
      { mesh: podium, label: "Lobby" },
      ...floors.map((mesh, i) => ({ mesh, label: `L${i + 2}` })),
      { mesh: penthouse, label: "Penthouse" },
    ];

    this.modelRoot.add(group);
  }

  buildOffice() {
    const group = new THREE.Group();
    const wall = this.mat(0xf0ece4);
    const frame = this.mat(slate, { metalness: 0.3 });
    const win = this.mat(glass, {
      roughness: 0.1,
      metalness: 0.5,
      transparent: true,
      opacity: 0.68,
      emissive: this.isNight ? 0xdcecff : 0x000000,
      emissiveIntensity: this.isNight ? 0.5 : 0,
    });

    const base = this.box(8, 0.3, 6, frame, 0, 0.15, 0);
    base.userData.floor = 0;
    group.add(base);

    const reception = this.box(7.2, 2.2, 5.2, wall, 0, 1.4, 0);
    reception.userData.floor = 1;
    group.add(reception);

    const work = this.box(7.2, 2.2, 5.2, wall, 0, 3.7, 0);
    work.userData.floor = 2;
    group.add(work);

    const meet = this.box(5.5, 1.8, 4.2, wall, 0, 5.7, 0);
    meet.userData.floor = 3;
    group.add(meet);

    [-2.2, 0, 2.2].forEach((x) => {
      group.add(this.box(1.6, 1.4, 0.1, win, x, 1.5, 2.65));
      group.add(this.box(1.6, 1.4, 0.1, win, x, 3.8, 2.65));
    });

    group.add(this.box(2.4, 0.2, 2.4, this.mat(brick), 0, 6.8, 0));

    this.floorMeshes = [
      { mesh: base, label: "Reception" },
      { mesh: reception, label: "Workspace" },
      { mesh: work, label: "Meeting" },
      { mesh: meet, label: "Roof" },
    ];

    this.modelRoot.add(group);
  }

  setModel(key) {
    this.modelKey = key;
    this.clearModel();
    if (key === "tower") this.buildTower();
    else if (key === "office") this.buildOffice();
    else this.buildVilla();

    this.renderFloorButtons();
    this.focusFloor(0, false);
    this.updateMeta();
    this.resetCamera();
  }

  updateMeta() {
    const meta = MODEL_META[this.modelKey];
    if (!this.metaEl || !meta) return;
    this.metaEl.innerHTML = `
      <h3>${meta.title}</h3>
      <p>${meta.copy}</p>
      <strong>${meta.price}</strong>
    `;
  }

  renderFloorButtons() {
    if (!this.floorsEl) return;
    const meta = MODEL_META[this.modelKey];
    this.floorsEl.innerHTML = "";
    meta.floors.forEach((label, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `view3d-floor${index === this.floorIndex ? " is-active" : ""}`;
      btn.textContent = label;
      btn.addEventListener("click", () => this.focusFloor(index));
      this.floorsEl.appendChild(btn);
    });
  }

  focusFloor(index, animate = true) {
    this.floorIndex = index;
    this.floorMeshes.forEach((item, i) => {
      const active = i === index;
      item.mesh.scale.setScalar(active ? 1.04 : 1);
      if (item.mesh.material && item.mesh.material.emissive) {
        item.mesh.material.emissive.setHex(active ? brick : 0x000000);
        item.mesh.material.emissiveIntensity = active ? 0.22 : 0;
      }
    });

    [...this.floorsEl?.querySelectorAll(".view3d-floor") || []].forEach((btn, i) => {
      btn.classList.toggle("is-active", i === index);
    });

    const targetY = this.floorMeshes[index]?.mesh.position.y || 2;
    if (animate) {
      this.controls.target.set(0, targetY, 0);
      this.camera.position.y = Math.max(4.5, targetY + 4.5);
    }
  }

  setDayNight(night) {
    const keepFloor = this.floorIndex;
    this.isNight = night;
    this.scene.fog.color.set(night ? 0x090b12 : 0x1a1c22);
    this.ambient.intensity = night ? 0.22 : 0.55;
    this.sun.intensity = night ? 0.25 : 1.35;
    this.fill.intensity = night ? 0.15 : 0.35;
    this.accent.intensity = night ? 1.4 : 0.55;
    this.ground.material.color.set(night ? 0x151820 : 0x2a303b);
    this.setModel(this.modelKey);
    this.focusFloor(Math.min(keepFloor, this.floorMeshes.length - 1), false);
    if (this.dayNightBtn) {
      this.dayNightBtn.textContent = night ? "Lighting: Night" : "Lighting: Day";
    }
  }

  resetCamera() {
    const tall = this.modelKey === "tower";
    this.camera.position.set(tall ? 18 : 15, tall ? 12 : 9, tall ? 20 : 17);
    this.controls.target.set(0, tall ? 4.5 : 2.8, 0);
    this.controls.update();
  }

  bindUI() {
    document.querySelectorAll("[data-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-model]").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        this.setModel(btn.dataset.model);
      });
    });

    this.autoRotateBtn?.addEventListener("click", () => {
      this.controls.autoRotate = !this.controls.autoRotate;
      this.autoRotateBtn.textContent = `Auto Rotate: ${this.controls.autoRotate ? "On" : "Off"}`;
    });

    this.dayNightBtn?.addEventListener("click", () => {
      this.setDayNight(!this.isNight);
    });

    this.resetBtn?.addEventListener("click", () => this.resetCamera());

    this.expandBtn?.addEventListener("click", () => this.openFullscreen());
    this.closeModalBtn?.addEventListener("click", () => this.closeFullscreen());

    document.querySelectorAll("[data-open-3d]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("view3d")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => this.openFullscreen(), 450);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeFullscreen();
    });
  }

  openFullscreen() {
    if (!this.modal || !this.modalBody || !this.shell) return;
    this.modal.hidden = false;
    this.modalBody.appendChild(this.shell);
    document.body.classList.add("is-3d-open");
    this.visible = true;
    requestAnimationFrame(() => this.onResize());
  }

  closeFullscreen() {
    if (!this.modal || !this.shell) return;
    const section = document.querySelector("#view3d .container");
    section?.appendChild(this.shell);
    this.modal.hidden = true;
    document.body.classList.remove("is-3d-open");
    requestAnimationFrame(() => this.onResize());
  }

  observeVisibility() {
    const section = document.getElementById("view3d");
    if (!section || !("IntersectionObserver" in window)) {
      this.visible = true;
      return;
    }
    this.visible = false;
    const io = new IntersectionObserver(
      (entries) => {
        this.visible = entries.some((e) => e.isIntersecting) || !this.modal?.hidden;
      },
      { threshold: 0.12 }
    );
    io.observe(section);
  }

  onResize() {
    if (!this.stage || !this.renderer || !this.camera) return;
    const { clientWidth: w, clientHeight: h } = this.stage;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  start() {
    const tick = () => {
      this.raf = requestAnimationFrame(tick);
      if (!this.ready) return;
      if (this.visible || !this.modal?.hidden) {
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
      }
    };
    tick();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.propertyViewer3D = new PropertyViewer3D();
});
