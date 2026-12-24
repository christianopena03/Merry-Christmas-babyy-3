// Interactive 3D Christmas tree for Lovely Nallares.
// Uses Three.js loaded from the CDN in index.html.
(() => {
  const canvas = document.getElementById("christmasCanvas");
  if (!canvas || !window.THREE) {
    console.error("Could not start the 3D tree. Check your internet connection and Three.js script.");
    return;
  }

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x10231a, 13, 27);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 6.5, 15.8);
  camera.lookAt(0, 2.7, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  else renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  // Transparent clear keeps the 3D scene seamless with the page background.
  renderer.setClearColor(0x000000, 0);

  scene.add(new THREE.HemisphereLight(0xddeeff, 0x172817, 0.82));

  const key = new THREE.DirectionalLight(0xffe3b1, 1.55);
  key.position.set(-5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -5;
  scene.add(key);

  const fill = new THREE.PointLight(0x4c9662, 0.85, 18);
  fill.position.set(4, 3, -4);
  scene.add(fill);

  const starGlow = new THREE.PointLight(0xffc75f, 1.5, 6);
  starGlow.position.set(0, 5.7, 0.8);
  scene.add(starGlow);

  // One slow-turning group keeps the tree, presents, and gift hit areas together.
  const display = new THREE.Group();
  scene.add(display);

  const tree = new THREE.Group();
  tree.scale.setScalar(1.28);
  tree.position.y = 0.06;
  display.add(tree);

  // Lush evergreen made from overlapping whorls of real 3D boughs.
  const core = new THREE.Mesh(
    new THREE.ConeGeometry(1.92, 5.12, 64, 18),
    new THREE.MeshStandardMaterial({ color: 0x145a35, roughness: 0.96, metalness: 0.0 })
  );
  core.position.y = 2.35;
  core.castShadow = true;
  core.receiveShadow = true;
  tree.add(core);

  const greens = [0x0b4a2b, 0x105a34, 0x176b3d, 0x207a47, 0x28834d, 0x145d35];
  const branchMats = greens.map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0.01 }));
  const needleMats = [
    new THREE.MeshStandardMaterial({ color: 0x15552e, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x1b6538, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x0c4527, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x22683a, roughness: 0.96 })
  ];

  // Eight overlapping levels of outward-and-downward branches.
  const branchLevels = 8;
  for (let level = 0; level < branchLevels; level++) {
    const t = level / (branchLevels - 1);
    const y = 0.38 + t * 4.35;
    const reach = 2.12 * (1 - t) + 0.12;
    const count = 22 + (level % 2) * 4;
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2 + level * 0.19;
      const length = reach * (0.92 + Math.random() * 0.16);
      const start = new THREE.Vector3(Math.cos(a) * 0.10, y, Math.sin(a) * 0.10);
      const direction = new THREE.Vector3(Math.cos(a) * length, -length * (0.18 + Math.random() * 0.08), Math.sin(a) * length);
      const branchLength = direction.length();
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.19 * (1 - t * 0.62), branchLength, 8, 2),
        branchMats[(level + j) % branchMats.length]
      );
      branch.position.copy(start).addScaledVector(direction, 0.5);
      branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
      branch.castShadow = true;
      branch.receiveShadow = true;
      tree.add(branch);

      // Secondary sprays make each bough look full rather than like a bare cone.
      for (let k = 0; k < 3; k++) {
        const u = 0.48 + k * 0.17;
        const pos = start.clone().addScaledVector(direction, u);
        const side = (k % 2 ? 1 : -1) * (0.18 + Math.random() * 0.10);
        const sprayDir = new THREE.Vector3(
          Math.cos(a) * 0.28 + Math.cos(a + Math.PI / 2) * side,
          -0.20,
          Math.sin(a) * 0.28 + Math.sin(a + Math.PI / 2) * side
        ).normalize();
        const spray = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.42, 6, 1), needleMats[(j + k + level) % needleMats.length]);
        spray.position.copy(pos).addScaledVector(sprayDir, 0.18);
        spray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sprayDir);
        spray.castShadow = true;
        tree.add(spray);
      }
    }
  }

  // Fine pine tips across the outer surface for a natural evergreen outline.
  for (let i = 0; i < 760; i++) {
    const y = 0.24 + Math.random() * 4.72;
    const t = (y - 0.24) / 4.72;
    const outer = 2.08 * (1 - t) + 0.055;
    const angle = Math.random() * Math.PI * 2;
    const radius = outer * (0.76 + Math.random() * 0.23);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.055 + Math.random() * 0.055, 0.25 + Math.random() * 0.22, 5),
      needleMats[i % needleMats.length]
    );
    tip.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    tip.rotation.z = (Math.random() - 0.5) * 0.65;
    tip.rotation.x = (Math.random() - 0.5) * 0.65;
    tip.rotation.y = angle;
    tree.add(tip);
  }

  // A visible natural trunk that reaches the snow.
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.28, 0.92, 24),
    new THREE.MeshStandardMaterial({ color: 0x684027, roughness: 1 })
  );
  trunk.position.y = -0.02;
  trunk.castShadow = true;
  tree.add(trunk);

  // Layered five-point star topper with a bright golden face and radiant rim.
  function makeStarShape(outerRadius, innerRadius) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }

  const star = new THREE.Group();
  star.position.set(0, 5.23, 0);
  star.userData.letter = "main";
  const starBack = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeStarShape(0.59, 0.265), {
      depth: 0.19, bevelEnabled: true, bevelThickness: 0.075,
      bevelSize: 0.045, bevelSegments: 5
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffbd45, emissive: 0xe99a19, emissiveIntensity: 0.95,
      metalness: 0.78, roughness: 0.2
    })
  );
  starBack.userData.letter = "main";
  starBack.castShadow = true;
  star.add(starBack);

  const starFace = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeStarShape(0.46, 0.205), {
      depth: 0.205, bevelEnabled: true, bevelThickness: 0.045,
      bevelSize: 0.025, bevelSegments: 4
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffed9a, emissive: 0xffc94f, emissiveIntensity: 0.62,
      metalness: 0.52, roughness: 0.18
    })
  );
  starFace.position.set(0, 0, 0.035);
  star.add(starFace);

  // Tiny raised center gives the topper a jewel-like finish.
  const starGem = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 24, 18),
    new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xffe38a, emissiveIntensity: 1.1,
      metalness: 0.25, roughness: 0.12
    })
  );
  starGem.position.set(0, 0.015, 0.255);
  star.add(starGem);
  tree.add(star);

  const starStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0xf3cb69, metalness: 0.8, roughness: 0.2 })
  );
  starStem.position.set(0, 4.91, 0.16);
  tree.add(starStem);

  // Ornaments, metallic caps, and hanging strings.
  const ornamentColors = [0xb72e3b, 0xd5ad59, 0x527d9d, 0xe7d8b4];
  const ornamentPositions = [
    [-0.8, 0.95, 0.68], [0.75, 1.3, 0.75], [-1.16, 1.85, 0.48],
    [1.1, 2.0, 0.52], [-0.52, 2.55, 0.83], [0.63, 2.85, 0.65],
    [-0.2, 3.55, 0.42], [1.38, 1.35, 0.12], [-1.45, 1.4, 0.1],
    [0.12, 2.05, 1.35], [-0.92, 3.1, 0.28], [0.94, 3.2, 0.24],
    [0.25, 1.05, 1.0], [-0.25, 4.0, 0.3], [1.0, 2.5, 0.25]
  ];
  const ornaments = [];
  ornamentPositions.forEach((p, i) => {
    const color = ornamentColors[i % ornamentColors.length];
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 24, 18),
      new THREE.MeshStandardMaterial({
        color, metalness: 0.75, roughness: 0.19,
        emissive: color, emissiveIntensity: 0.08
      })
    );
    ball.position.set(...p);
    ball.castShadow = true;
    tree.add(ball);
    ornaments.push(ball);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 0.07, 10),
      new THREE.MeshStandardMaterial({ color: 0xe1c27c, metalness: 0.8 })
    );
    cap.position.set(p[0], p[1] + 0.13, p[2]);
    tree.add(cap);
  });

  // A visible spiral string with jewel-toned Christmas bulbs and golden wire.
  const bulbs = [];
  const lightPoints = [];
  const bulbGeo = new THREE.SphereGeometry(0.057, 16, 12);
  const bulbColors = [0xffd477, 0xff5261, 0x5dc8ff, 0x65e39a, 0xfff1d0];
  const bulbMaterials = bulbColors.map(color => new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 0.72, roughness: 0.22, metalness: 0.08
  }));
  for (let i = 0; i < 168; i++) {
    const t = i / 167;
    const angle = t * Math.PI * 15;
    const radius = 2.02 * (1 - t) + 0.075;
    const y = 0.24 + t * 4.82;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    lightPoints.push(new THREE.Vector3(x, y, z));
    const bulb = new THREE.Mesh(bulbGeo, bulbMaterials[i % bulbMaterials.length]);
    bulb.position.set(x, y, z);
    tree.add(bulb);
    bulbs.push(bulb);
  }
  const lightWire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lightPoints), 520, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xd7b56c, metalness: 0.72, roughness: 0.3 })
  );
  tree.add(lightWire);

  // A broad, circular snow blanket beneath the tree (no rectangular ground panel).
  const snowMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5f8fb, roughness: 1, metalness: 0
  });
  const snowBase = new THREE.Mesh(
    new THREE.CircleGeometry(4.55, 160),
    snowMaterial
  );
  snowBase.rotation.x = -Math.PI / 2;
  snowBase.position.y = -0.405;
  snowBase.receiveShadow = true;
  scene.add(snowBase);

  // Soft, slightly raised snow drift around the tree's base.
  const driftMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const snowRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.18, 0.22, 18, 144), driftMaterial
  );
  snowRing.rotation.x = Math.PI / 2;
  snowRing.position.y = -0.335;
  snowRing.scale.set(1, 0.78, 1);
  scene.add(snowRing);
  for (let i = 0; i < 58; i++) {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 + Math.random() * 0.15, 14, 10), driftMaterial
    );
    const a = Math.random() * Math.PI * 2;
    const r = 2.65 + Math.random() * 1.45;
    mound.position.set(Math.cos(a) * r, -0.345, Math.sin(a) * r);
    mound.scale.y = 0.28;
    scene.add(mound);
  }

  // Five individually clickable presents in a mix of shapes and sizes.
  const gifts = [];
  const clickable = [starBack];

  function heartGeometry(size) {
    const shape = new THREE.Shape();
    shape.moveTo(0, size * 0.22);
    shape.bezierCurveTo(-size * 0.58, size * 0.72, -size * 0.82, size * 0.05, 0, -size * 0.52);
    shape.bezierCurveTo(size * 0.82, size * 0.05, size * 0.58, size * 0.72, 0, size * 0.22);
    return new THREE.ExtrudeGeometry(shape, { depth: size * 0.28, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: size * 0.035, bevelThickness: size * 0.035 });
  }

  function makeGift(x, z, color, keyName, size, angle, type) {
    const group = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.05 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xffe7a0, metalness: 0.48, roughness: 0.24 });
    const lidMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(1.12), roughness: 0.3, metalness: 0.05 });
    let bodyHeight = size * 0.62;
    let width = size, depth = size, height = size * 0.68;

    if (type === 'heart') {
      const heart = new THREE.Mesh(heartGeometry(size * 0.82), boxMat);
      heart.position.set(0, size * 0.46, -size * 0.14);
      heart.castShadow = true; heart.receiveShadow = true; group.add(heart);
      const band = new THREE.Mesh(new THREE.BoxGeometry(size * 0.11, size * 0.88, size * 0.38), ribbonMat);
      band.position.set(0, size * 0.47, size * 0.03); group.add(band);
      bodyHeight = size * 0.95;
    } else {
      if (type === 'flat') { width = size * 1.32; depth = size * 1.12; height = size * 0.34; }
      if (type === 'rectangle') { width = size * 1.28; depth = size * 0.82; height = size * 0.72; }
      const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), boxMat);
      body.position.y = height / 2; body.castShadow = true; body.receiveShadow = true; group.add(body);
      bodyHeight = height;
      const lidHeight = type === 'flat' ? size * 0.09 : size * 0.12;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(width * 1.04, lidHeight, depth * 1.04), lidMat);
      lid.position.y = height + lidHeight * 0.35; lid.castShadow = true; group.add(lid);
      const vertical = new THREE.Mesh(new THREE.BoxGeometry(width * 0.13, height + lidHeight, depth * 1.035), ribbonMat);
      vertical.position.y = (height + lidHeight) / 2; group.add(vertical);
      const across = new THREE.Mesh(new THREE.BoxGeometry(width * 1.035, lidHeight * 0.85, depth * 0.14), ribbonMat);
      across.position.y = height + lidHeight * 0.65; group.add(across);

      // Polka-dot wrapping: tiny raised dots on the front face and lid.
      const dotColor = color === 0xffd45f || color === 0xffd66e ? 0xff5c9d : 0xffdf78;
      const dotMat = new THREE.MeshStandardMaterial({
        color: dotColor, emissive: dotColor, emissiveIntensity: 0.12,
        roughness: 0.28, metalness: 0.08
      });
      const dotGeo = new THREE.SphereGeometry(size * 0.035, 12, 10);
      for (let row = 0; row < 2; row++) {
        for (let col = -1; col <= 1; col++) {
          const dot = new THREE.Mesh(dotGeo, dotMat);
          dot.position.set(col * width * 0.25, height * (row ? 0.69 : 0.31), depth / 2 + 0.012);
          group.add(dot);
        }
      }
      for (let col = -1; col <= 1; col++) {
        const lidDot = new THREE.Mesh(dotGeo, dotMat);
        lidDot.scale.setScalar(0.78);
        lidDot.position.set(col * width * 0.24, height + size * 0.105, depth * 0.29);
        group.add(lidDot);
      }
    }

    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(size * 0.12, size * 0.032, 10, 24), ribbonMat);
      loop.scale.set(1, 0.72, 0.7);
      loop.position.set(side * size * 0.09, bodyHeight + size * 0.16, 0);
      group.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.05, 14, 12), ribbonMat);
    knot.position.y = bodyHeight + size * 0.16; group.add(knot);
    group.position.set(x, -0.25, z);
    group.rotation.y = angle;
    display.add(group); gifts.push(group);

    const hitArea = new THREE.Mesh(
      new THREE.BoxGeometry(size * 1.75, size * 1.7, size * 1.7),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitArea.position.set(x, bodyHeight * 0.48 - 0.12, z);
    hitArea.rotation.y = angle;
    hitArea.userData.letter = keyName;
    display.add(hitArea);
    clickable.push(hitArea);
  }

  // Five presents arranged as a complete ring around the tree.
  const giftColors = [
    0xff5f9f, 0xffd23f, 0xff80b4, 0xffc52e, 0xff6fa9
  ];
  const giftTypes = ['box', 'flat', 'rectangle', 'box', 'flat'];
  const giftSizes = [0.88, 0.82, 0.86, 0.92, 0.84];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const radius = 2.78;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    makeGift(x, z, giftColors[i], `gift${i + 1}`, giftSizes[i], -angle, giftTypes[i]);
  }

  // Soft floating snow specks in the 3D scene.
  const snowCount = 260;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 11;
    snowPositions[i * 3 + 1] = Math.random() * 7;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const snow = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xf7fbff, size: 0.035, transparent: true, opacity: 0.75 })
  );
  scene.add(snow);

  // Reliable hit-testing: only invisible gift hitboxes and the star are tested,
  // so branches and decorations cannot block clicks.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function onCanvasClick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (!hits.length) return;
    const keyName = hits[0].object.userData.letter;
    if (keyName) {
      document.dispatchEvent(new CustomEvent("open-letter", { detail: keyName }));
    }
  }
  canvas.addEventListener("click", onCanvasClick);
  canvas.style.cursor = "pointer";

  let pointerX = 0;
  let pointerY = 0;
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.08;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.04;
  });

  function resizeChristmasTree() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  window.resizeChristmasTree = resizeChristmasTree;
  if (window.ResizeObserver) new ResizeObserver(resizeChristmasTree).observe(canvas);
  window.addEventListener("resize", resizeChristmasTree);
  resizeChristmasTree();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // A complete, gentle revolution takes about 52 seconds.
    display.rotation.y = t * 0.12 + pointerX;
    tree.rotation.x += (pointerY - tree.rotation.x) * 0.02;

    star.rotation.y = Math.sin(t * 1.15) * 0.1;
    star.scale.setScalar(1 + Math.sin(t * 2.1) * 0.035);
    starGlow.intensity = 2.0 + Math.sin(t * 2.4) * 0.4;

    ornaments.forEach((o, i) => {
      const pulse = 1 + Math.sin(t * 1.8 + i) * 0.035;
      o.scale.setScalar(pulse);
    });
    bulbs.forEach((b, i) => {
      b.material.emissiveIntensity = 0.48 + (Math.sin(t * 2.8 + i * 0.42) + 1) * 0.24;
      const pulse = 1 + Math.max(0, Math.sin(t * 2.8 + i * 0.42)) * 0.12;
      b.scale.setScalar(pulse);
    });

    const positions = snow.geometry.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      const idx = i * 3;
      positions[idx + 1] -= 0.012;
      positions[idx] += Math.sin(t + i) * 0.0008;
      if (positions[idx + 1] < -0.2) {
        positions[idx + 1] = 6.8;
        positions[idx] = (Math.random() - 0.5) * 11;
      }
    }
    snow.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();
})();
