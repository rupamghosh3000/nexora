// NEXORA Three.js 3D Environment Manager

class NexoraThreeScene {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.objects = [];
    this.mouse = new THREE.Vector2(-999, -999);
    this.targetMouse = new THREE.Vector2(-999, -999);
    this.scrollOffsetY = 0;
    this.activeCategoryFilter = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.z = 6;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // Group for objects
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xadc6ff, 2, 50);
    pointLight1.position.set(5, 5, 5);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffb0cd, 1.5, 50);
    pointLight2.position.set(-5, -5, 2);
    this.scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x91db2a, 1.2, 50);
    pointLight3.position.set(0, 6, -3);
    this.scene.add(pointLight3);

    // Create Tech Objects based on screen performance
    const isMobile = window.innerWidth < 768;
    const objectCount = isMobile ? 6 : 14;

    this.createObjects(objectCount);

    // Event Listeners
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));
    window.addEventListener("scroll", () => this.onScroll());
    window.addEventListener("resize", () => this.onResize());

    // Animation Loop
    this.animate();
  }

  createObjects(count) {
    const colors = [0xadc6ff, 0xffb0cd, 0x91db2a, 0x9780e9, 0xf5f5f4];
    const categoryTags = ["AI / ML", "CODING", "WEB DEVELOPMENT", "CYBERSECURITY", "ROBOTICS", "CLOUD", "WORKSHOP", "HACKATHON"];

    for (let i = 0; i < count; i++) {
      const category = categoryTags[i % categoryTags.length];
      const geometries = [
        new THREE.BoxGeometry(0.8, 0.8, 0.8),                  // Terminal / Cube
        new THREE.IcosahedronGeometry(0.65, 0),                 // AI Brain
        new THREE.TorusGeometry(0.5, 0.18, 16, 100),            // Cyber Ring
        new THREE.OctahedronGeometry(0.75, 0),                 // Gem / Code
        new THREE.CylinderGeometry(0.4, 0.4, 0.9, 32),          // Container
        new THREE.TorusKnotGeometry(0.35, 0.12, 64, 16)         // Quantum Node
      ];

      const geometry = geometries[i % geometries.length];
      const material = new THREE.MeshPhongMaterial({
        color: colors[i % colors.length],
        shininess: 100,
        specular: 0x555555,
        transparent: true,
        opacity: 0.85,
        wireframe: i % 4 === 3
      });

      const mesh = new THREE.Mesh(geometry, material);

      // Random position in spherical space
      const radius = 3.2 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.8;

      mesh.position.x = radius * Math.cos(theta) * Math.cos(phi);
      mesh.position.y = radius * Math.sin(phi);
      mesh.position.z = radius * Math.sin(theta) * Math.cos(phi);

      mesh.userData = {
        category: category,
        originalPos: mesh.position.clone(),
        rotationSpeedX: (Math.random() - 0.5) * 0.015,
        rotationSpeedY: (Math.random() - 0.5) * 0.015,
        floatSpeed: 0.001 + Math.random() * 0.002,
        floatOffset: Math.random() * Math.PI * 2,
        originalScale: mesh.scale.clone(),
        targetScale: 1.0,
        highlighted: false
      };

      this.group.add(mesh);
      this.objects.push(mesh);
    }
  }

  onMouseMove(event) {
    this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onScroll() {
    this.scrollOffsetY = window.scrollY * 0.001;
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  highlightCategories(categories) {
    if (!categories || categories.length === 0) {
      this.objects.forEach((obj) => {
        obj.userData.highlighted = false;
        obj.userData.targetScale = 1.0;
        obj.material.opacity = 0.85;
      });
      return;
    }

    this.objects.forEach((obj) => {
      const match = categories.includes(obj.userData.category);
      obj.userData.highlighted = match;
      obj.userData.targetScale = match ? 1.5 : 0.6;
      obj.material.opacity = match ? 1.0 : 0.25;
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.001;

    // Smooth mouse lerp
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

    // Group gentle rotation + scroll pitch
    this.group.rotation.y = time * 0.08 + this.mouse.x * 0.3;
    this.group.rotation.x = this.scrollOffsetY * 0.5 + this.mouse.y * 0.2;

    // Object organic physics
    this.objects.forEach((obj) => {
      // Rotation
      obj.rotation.x += obj.userData.rotationSpeedX;
      obj.rotation.y += obj.userData.rotationSpeedY;

      // Floating sine wave
      const floatY = Math.sin(time * 1.5 + obj.userData.floatOffset) * 0.25;
      
      // Scale lerp
      const currentScale = obj.scale.x;
      const targetScale = obj.userData.targetScale;
      const newScale = currentScale + (targetScale - currentScale) * 0.08;
      obj.scale.set(newScale, newScale, newScale);

      // Target position lerp
      let targetX = obj.userData.originalPos.x;
      let targetY = obj.userData.originalPos.y + floatY;
      let targetZ = obj.userData.originalPos.z;

      // If highlighted by Smart Match, pull closer to center
      if (obj.userData.highlighted) {
        targetX *= 0.6;
        targetY = Math.sin(time * 2 + obj.userData.floatOffset) * 0.4;
        targetZ *= 0.6;
      }

      // Mouse repulsion in screen space
      const mouseDist = Math.sqrt(
        Math.pow(obj.position.x - this.mouse.x * 3, 2) +
        Math.pow(obj.position.y - this.mouse.y * 3, 2)
      );

      if (mouseDist < 2.0 && !obj.userData.highlighted) {
        const force = (2.0 - mouseDist) * 0.15;
        targetX += (obj.position.x - this.mouse.x * 3) * force;
        targetY += (obj.position.y - this.mouse.y * 3) * force;
      }

      obj.position.x += (targetX - obj.position.x) * 0.05;
      obj.position.y += (targetY - obj.position.y) * 0.05;
      obj.position.z += (targetZ - obj.position.z) * 0.05;
    });

    this.renderer.render(this.scene, this.camera);
  }
}
