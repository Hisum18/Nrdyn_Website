// scene.js — Three.js scroll-driven 3D scene for nrdyn landing
// Business-relevant metaphors:
//   agent   — central AI core orchestrating orbital service nodes via data lines
//   network — cubic lattice of network nodes with pulsing connections
//   neural  — neural-cloud point field with synaptic flashes

(function () {
  let renderer, scene, camera, clock;
  let group;
  let raf = null;
  let mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0;
  let state = {
    variant: 'agent',
    accent: '#C98A5E',
    theme: 'dark',
    speed: 1,
    intensity: 1,
  };

  const COLORS = {
    accent: new THREE.Color('#C98A5E'),
    accent2: new THREE.Color('#8FA8C4'),
  };

  function init(canvas) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    scene = new THREE.Scene();
    scene.background = null;

    camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 8);

    clock = new THREE.Clock();

    const hemi = new THREE.HemisphereLight(0xffffff, 0x222233, 0.5);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(3, 4, 4);
    scene.add(key);

    const fill = new THREE.PointLight(COLORS.accent.getHex(), 3, 22, 1.2);
    fill.position.set(-3, -2, 3);
    fill.name = 'fill';
    scene.add(fill);

    const rim = new THREE.PointLight(COLORS.accent2.getHex(), 2.2, 22, 1.2);
    rim.position.set(2, -3, -2);
    rim.name = 'rim';
    scene.add(rim);

    group = new THREE.Group();
    scene.add(group);

    buildAgent();
    buildNetwork();
    buildNeural();
    setVariant(state.variant);

    window.addEventListener('mousemove', onMouse, { passive: true });
    window.addEventListener('resize', onResize);

    // Re-evaluate if the user flips the OS setting mid-session.
    if (reduceMotion) {
      const onPrefChange = function () { startLoop(); };
      if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onPrefChange);
      else if (reduceMotion.addListener) reduceMotion.addListener(onPrefChange);
    }

    startLoop();
  }

  // ───────────────────────────────────────────────────────────────
  // VARIANT 1 — AGENT
  // Central glowing AI core surrounded by orbital service nodes,
  // connected by data lines with pulses traveling along them.
  // ───────────────────────────────────────────────────────────────
  function buildAgent() {
    const g = new THREE.Group();
    g.name = 'variant-agent';

    // Central AI core — glassy iridescent icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(0.62, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.4,
      roughness: 0.12,
      transmission: 0.7,
      thickness: 0.8,
      ior: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      iridescence: 1,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [120, 700],
      emissive: new THREE.Color(state.accent),
      emissiveIntensity: 0.35,
      envMapIntensity: 1.2,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.name = 'agent-core';
    g.add(core);

    // Inner halo ring
    const haloGeo = new THREE.TorusGeometry(0.85, 0.012, 32, 200);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.accent),
      transparent: true,
      opacity: 0.55,
    });
    const halo1 = new THREE.Mesh(haloGeo, haloMat);
    halo1.rotation.x = Math.PI / 2.4;
    halo1.name = 'agent-halo1';
    g.add(halo1);

    const halo2 = new THREE.Mesh(haloGeo, haloMat.clone());
    halo2.rotation.x = Math.PI / 3;
    halo2.rotation.y = Math.PI / 2.6;
    halo2.scale.setScalar(1.3);
    halo2.material.opacity = 0.3;
    halo2.name = 'agent-halo2';
    g.add(halo2);

    // Orbital service nodes (representing connected systems/services)
    const NODE_COUNT = 9;
    const nodeGeo = new THREE.IcosahedronGeometry(0.11, 0);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.85,
      roughness: 0.18,
      emissive: new THREE.Color(state.accent),
      emissiveIntensity: 0.4,
    });

    const nodesGroup = new THREE.Group();
    nodesGroup.name = 'agent-nodes';
    const nodePositions = [];

    for (let i = 0; i < NODE_COUNT; i++) {
      // Distribute on a tilted band (orbital)
      const t = i / NODE_COUNT;
      const theta = t * Math.PI * 2;
      const r = 2.0 + Math.sin(theta * 2) * 0.15;
      const yJ = (Math.sin(theta * 3) * 0.5);
      const node = new THREE.Mesh(nodeGeo, nodeMat.clone());
      const pos = new THREE.Vector3(
        Math.cos(theta) * r,
        yJ,
        Math.sin(theta) * r * 0.85
      );
      node.position.copy(pos);
      node.userData.basePos = pos.clone();
      node.userData.phase = Math.random() * Math.PI * 2;
      node.userData.orbitSpeed = 0.08 + Math.random() * 0.04;
      node.userData.angle = theta;
      nodesGroup.add(node);
      nodePositions.push(pos);
    }
    g.add(nodesGroup);

    // Connection lines from core to each node
    const linesGroup = new THREE.Group();
    linesGroup.name = 'agent-lines';
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(state.accent),
      transparent: true,
      opacity: 0.35,
    });
    for (let i = 0; i < NODE_COUNT; i++) {
      const p = nodePositions[i];
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        p.clone(),
      ]);
      const line = new THREE.Line(geo, lineMat);
      line.userData.targetIdx = i;
      linesGroup.add(line);
    }
    g.add(linesGroup);

    // Data pulses (small bright dots that travel from core out to nodes)
    const pulseGroup = new THREE.Group();
    pulseGroup.name = 'agent-pulses';
    const pulseGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
    });
    for (let i = 0; i < NODE_COUNT; i++) {
      const pulse = new THREE.Mesh(pulseGeo, pulseMat.clone());
      pulse.userData.targetIdx = i;
      pulse.userData.t = Math.random();
      pulse.userData.speed = 0.35 + Math.random() * 0.25;
      pulseGroup.add(pulse);
    }
    g.add(pulseGroup);

    g.visible = false;
    group.add(g);
  }

  // ───────────────────────────────────────────────────────────────
  // VARIANT 2 — NETWORK
  // Cubic lattice of network nodes connected by an icosphere mesh
  // ───────────────────────────────────────────────────────────────
  function buildNetwork() {
    const g = new THREE.Group();
    g.name = 'variant-network';

    // Outer wireframe icosphere (the network topology)
    const outerGeo = new THREE.IcosahedronGeometry(1.85, 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.accent),
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.name = 'network-outer';
    g.add(outer);

    // Inner solid (the data center / server core)
    const innerGeo = new THREE.IcosahedronGeometry(0.75, 0);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.9,
      roughness: 0.15,
      iridescence: 0.7,
      iridescenceIOR: 1.3,
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.name = 'network-inner';
    g.add(inner);

    // Node points distributed on outer sphere (network endpoints)
    const nodes = new THREE.Group();
    nodes.name = 'network-nodes';
    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(state.accent) });
    const COUNT = 32;
    for (let i = 0; i < COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i; // golden spiral
      const r = 2.2 + Math.random() * 0.2;
      const n = new THREE.Mesh(nodeGeo, nodeMat.clone());
      n.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
      n.userData.basePos = n.position.clone();
      n.userData.phase = Math.random() * Math.PI * 2;
      nodes.add(n);
    }
    g.add(nodes);

    g.visible = false;
    group.add(g);
  }

  // ───────────────────────────────────────────────────────────────
  // VARIANT 3 — NEURAL
  // Particle cloud forming a brain-like torus with synaptic flashes
  // ───────────────────────────────────────────────────────────────
  function buildNeural() {
    const g = new THREE.Group();
    g.name = 'variant-neural';

    const COUNT = 4200;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);

    const c1 = new THREE.Color(state.accent);
    const c2 = new THREE.Color('#ffffff');

    for (let i = 0; i < COUNT; i++) {
      // Toroidal "brain" distribution
      const R = 1.75 + (Math.random() - 0.5) * 0.5;
      const r = 0.55 + (Math.random() - 0.5) * 0.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 2;
      positions[i * 3 + 0] = (R + r * Math.cos(phi)) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi);
      positions[i * 3 + 2] = (R + r * Math.cos(phi)) * Math.sin(theta);

      const c = c1.clone().lerp(c2, Math.random() * 0.85);
      colors[i * 3 + 0] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geo, mat);
    particles.name = 'neural-cloud';
    g.add(particles);

    // Center synapse glow
    const glowGeo = new THREE.IcosahedronGeometry(0.32, 2);
    const glowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(state.accent),
      transparent: true,
      opacity: 0.7,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.name = 'neural-glow';
    g.add(glow);

    g.visible = false;
    group.add(g);
  }

  // ───────────────────────────────────────────────────────────────
  function setVariant(v) {
    state.variant = v;
    group.children.forEach((c) => {
      if (c.name && c.name.startsWith('variant-')) {
        c.visible = c.name === 'variant-' + v;
      }
    });
  }

  function setAccent(hex) {
    state.accent = hex;
    COLORS.accent.set(hex);

    const fill = scene.getObjectByName('fill');
    if (fill) fill.color.set(hex);

    // Agent variant
    const core = scene.getObjectByName('agent-core');
    if (core) core.material.emissive.set(hex);
    ['agent-halo1', 'agent-halo2'].forEach(n => {
      const o = scene.getObjectByName(n);
      if (o) o.material.color.set(hex);
    });
    const nodesG = scene.getObjectByName('agent-nodes');
    if (nodesG) nodesG.children.forEach(n => n.material.emissive.set(hex));
    const linesG = scene.getObjectByName('agent-lines');
    if (linesG) linesG.children.forEach(l => l.material.color.set(hex));

    // Network variant
    const outer = scene.getObjectByName('network-outer');
    if (outer) outer.material.color.set(hex);
    const netNodes = scene.getObjectByName('network-nodes');
    if (netNodes) netNodes.children.forEach(n => n.material.color.set(hex));

    // Neural variant
    const cloud = scene.getObjectByName('neural-cloud');
    if (cloud) {
      const colors = cloud.geometry.attributes.color.array;
      const c1 = new THREE.Color(hex);
      const c2 = new THREE.Color('#ffffff');
      for (let i = 0; i < colors.length / 3; i++) {
        const mixed = c1.clone().lerp(c2, (i % 100) / 100 * 0.85);
        colors[i * 3 + 0] = mixed.r;
        colors[i * 3 + 1] = mixed.g;
        colors[i * 3 + 2] = mixed.b;
      }
      cloud.geometry.attributes.color.needsUpdate = true;
    }
    const glow = scene.getObjectByName('neural-glow');
    if (glow) glow.material.color.set(hex);
  }

  function setTheme(t) {
    state.theme = t;
    renderer.toneMappingExposure = t === 'light' ? 1.15 : 1.0;
  }
  function setSpeed(s) { state.speed = s; }
  function setIntensity(i) { state.intensity = i; }
  function setProgress(p) { scroll = Math.max(0, Math.min(1, p)); }

  function onMouse(e) {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  }
  function onResize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    // With the loop stopped there is nothing to repaint the resized buffer.
    if (raf === null) frame();
  }

  // CSS cannot stop a WebGL render loop, so prefers-reduced-motion has to be
  // handled here: paint a single still frame and leave rAF alone entirely.
  const reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function animate() {
    raf = requestAnimationFrame(animate);
    frame();
  }

  function startLoop() {
    if (reduceMotion && reduceMotion.matches) {
      if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
      frame();               // one static frame, then nothing
      return;
    }
    if (raf === null) animate();
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    const dolly = 8 + scroll * 1.5;
    camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.05;
    camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.05;
    camera.position.z += (dolly - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);

    const speed = state.speed * state.intensity;
    group.rotation.y += dt * 0.16 * speed;
    group.rotation.x = Math.sin(t * 0.2) * 0.1 + scroll * 0.6;
    group.position.y = -scroll * 0.5 + Math.sin(t * 0.6) * 0.03;
    group.scale.setScalar(1 - scroll * 0.18);

    if (state.variant === 'agent') {
      const core = scene.getObjectByName('agent-core');
      if (core) {
        core.rotation.x += dt * 0.45 * speed;
        core.rotation.y -= dt * 0.3 * speed;
        const pulse = 1 + Math.sin(t * 1.4) * 0.04;
        core.scale.setScalar(pulse);
      }
      const halo1 = scene.getObjectByName('agent-halo1');
      if (halo1) halo1.rotation.z += dt * 0.4 * speed;
      const halo2 = scene.getObjectByName('agent-halo2');
      if (halo2) halo2.rotation.z -= dt * 0.25 * speed;

      // Orbit nodes
      const nodesG = scene.getObjectByName('agent-nodes');
      const linesG = scene.getObjectByName('agent-lines');
      if (nodesG) {
        nodesG.children.forEach((n, i) => {
          const base = n.userData.basePos;
          const orbit = t * n.userData.orbitSpeed * speed;
          const cosO = Math.cos(orbit), sinO = Math.sin(orbit);
          // rotate base position around Y
          const nx = base.x * cosO - base.z * sinO;
          const nz = base.x * sinO + base.z * cosO;
          const ny = base.y + Math.sin(t * 1.2 + n.userData.phase) * 0.06;
          n.position.set(nx, ny, nz);

          // update line endpoint
          if (linesG && linesG.children[i]) {
            const line = linesG.children[i];
            const pos = line.geometry.attributes.position;
            pos.setXYZ(1, nx, ny, nz);
            pos.needsUpdate = true;
          }
        });
      }

      // Animate pulses traveling outward along lines
      const pulses = scene.getObjectByName('agent-pulses');
      if (pulses && nodesG) {
        pulses.children.forEach((p) => {
          p.userData.t += dt * p.userData.speed * speed;
          if (p.userData.t > 1) p.userData.t = 0;
          const target = nodesG.children[p.userData.targetIdx];
          if (target) {
            const tt = p.userData.t;
            p.position.set(
              target.position.x * tt,
              target.position.y * tt,
              target.position.z * tt
            );
            const fade = Math.sin(tt * Math.PI);
            p.material.opacity = fade;
            p.material.transparent = true;
            p.scale.setScalar(0.5 + fade * 0.8);
          }
        });
      }
    } else if (state.variant === 'network') {
      const outer = scene.getObjectByName('network-outer');
      if (outer) {
        outer.rotation.y += dt * 0.22 * speed;
        outer.rotation.x -= dt * 0.08 * speed;
      }
      const inner = scene.getObjectByName('network-inner');
      if (inner) {
        inner.rotation.y -= dt * 0.4 * speed;
        inner.rotation.x += dt * 0.2 * speed;
      }
      const netNodes = scene.getObjectByName('network-nodes');
      if (netNodes) {
        netNodes.children.forEach((n) => {
          const ph = n.userData.phase + t * speed * 1.2;
          const s = 1 + Math.sin(ph) * 0.08;
          n.position.copy(n.userData.basePos).multiplyScalar(s);
        });
      }
    } else if (state.variant === 'neural') {
      const cloud = scene.getObjectByName('neural-cloud');
      if (cloud) {
        cloud.rotation.y += dt * 0.12 * speed;
        cloud.rotation.x = Math.sin(t * 0.3) * 0.2;
      }
      const glow = scene.getObjectByName('neural-glow');
      if (glow) {
        const s = 1 + Math.sin(t * 1.6) * 0.1;
        glow.scale.setScalar(s);
        glow.rotation.y += dt * 0.4 * speed;
        glow.material.opacity = 0.55 + Math.sin(t * 1.6) * 0.2;
        glow.material.transparent = true;
      }
    }

    renderer.render(scene, camera);
  }

  // Scrolling past the hero fades the canvas to nothing. Once it is invisible
  // there is no reason to keep rendering it, so boot.js switches the loop off
  // and back on rather than paying for frames nobody can see.
  function setActive(on) {
    if (on) { startLoop(); return; }
    if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
  }

  window.nrdynScene = {
    init, setVariant, setAccent, setTheme, setSpeed, setProgress, setIntensity, setActive,
  };
})();
