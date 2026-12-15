
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e5);
scene.fog = new THREE.Fog(0xb9d9c2, 40, 150);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 250
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe4f5ff, 0x42623a, 2));

const sun = new THREE.DirectionalLight(0xfff0cf, 3);
sun.position.set(-25, 45, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -60;
sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60;
sun.shadow.camera.bottom = -60;
scene.add(sun);

const mat = (color, roughness = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const world = new THREE.Group();
scene.add(world);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  mat(0x43813c)
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
world.add(ground);

// GRASS
const grassGeo = new THREE.ConeGeometry(0.045, 0.35, 3);
grassGeo.translate(0, 0.17, 0);

const grass = new THREE.InstancedMesh(
  grassGeo,
  mat(0x72aa4c),
  9000
);

const dummy = new THREE.Object3D();

for (let i = 0; i < 9000; i++) {
  dummy.position.set(
    (Math.random() - 0.5) * 190,
    0,
    (Math.random() - 0.5) * 190
  );
  dummy.rotation.y = Math.random() * 6;
  dummy.scale.setScalar(0.5 + Math.random());
  dummy.updateMatrix();
  grass.setMatrixAt(i, dummy.matrix);
}
world.add(grass);

// RIVER
const waterGeo = new THREE.PlaneGeometry(12, 190, 40, 80);
waterGeo.rotateX(-Math.PI / 2);

const water = new THREE.Mesh(
  waterGeo,
  new THREE.MeshPhysicalMaterial({
    color: 0x3298ad,
    metalness: 0.25,
    roughness: 0.16,
    transparent: true,
    opacity: 0.9,
    clearcoat: 1
  })
);

water.position.set(18, 0.1, 0);
world.add(water);

// RIVER BANKS
for (const side of [-1, 1]) {
  const bank = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.4, 190),
    mat(0x927b4d)
  );
  bank.position.set(18 + side * 7, 0, 0);
  world.add(bank);
}

// PALM TREE
const trees = [];
const bunches = [];

function createPalm(x, z) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  world.add(tree);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.6, 5, 10),
    mat(0x755238)
  );

  trunk.position.y = 2.5;
  trunk.castShadow = true;
  tree.add(trunk);

  // Trunk rings
  for (let y = 0.6; y < 5; y += 0.45) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.43 + y * 0.02, 0.04, 5, 12),
      mat(0x9b7950)
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    tree.add(ring);
  }

  // Crown
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 12, 8),
    mat(0x397337)
  );
  crown.position.y = 5;
  tree.add(crown);

  // Fronds and leaflets
  for (let k = 0; k < 11; k++) {
    const angle = k * Math.PI * 2 / 11;
    const frond = new THREE.Group();
    frond.position.y = 5;
    frond.rotation.y = angle;

    const length = 3.3;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.09, length, 5),
      mat(0x9c9b55)
    );
    stem.rotation.x = Math.PI / 2;
    stem.position.z = -length / 2;
    frond.add(stem);

    for (let j = 0; j < 14; j++) {
      const t = j / 14;
      const width = 0.35 + Math.sin(t * Math.PI) * 0.7;

      for (const side of [-1, 1]) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.075, width, 4),
          mat(0x28713a)
        );
        leaf.position.set(
          side * width * 0.35,
          -0.15 - Math.sin(t * Math.PI) * 0.3,
          -t * length
        );
        leaf.rotation.z = side * -Math.PI / 2;
        frond.add(leaf);
      }
    }

    frond.rotation.x = -0.5;
    tree.add(frond);
  }

  // TBS fruit bunch
  const bunch = new THREE.Group();
  bunch.position.set(0.3, 4.1, 0.2);

  for (let i = 0; i < 25; i++) {
    const angle = i * 2.4;
    const radius = 0.2 + Math.random() * 0.15;

    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 9, 8),
      mat(i % 3 ? 0xd94818 : 0xf18a20, 0.4)
    );

    fruit.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius - 0.15,
      Math.sin(angle * 1.4) * radius
    );

    bunch.add(fruit);
  }

  tree.add(bunch);

  const marker = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 6, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffd65e
    })
  );

  marker.rotation.x = Math.PI / 2;
  marker.position.set(x, 1, z);
  world.add(marker);

  const spot = {
    x, z, available: true, marker, bunch
  };

  bunches.push(spot);
  trees.push(tree);
}

// PALM ESTATE
let treeNumber = 0;

for (let row = -5; row <= 5; row++) {
  for (let col = -5; col <= 5; col++) {
    const x = col * 10;
    const z = row * 11;

    if (Math.abs(x) < 7 && Math.abs(z) < 8) continue;
    if (x > 9 && x < 27) continue;

    createPalm(x, z);
    treeNumber++;
  }
}

// PLAYER
const player = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 0.8, 5, 8),
  mat(0x315b9a)
);
body.position.y = 1.05;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 12, 10),
  mat(0xc98d63)
);
head.position.y = 1.8;
player.add(head);

const hat = new THREE.Mesh(
  new THREE.CylinderGeometry(0.4, 0.4, 0.12, 12),
  mat(0x29472c)
);
hat.position.y = 2.05;
player.add(hat);

player.position.set(0, 0, 0);
scene.add(player);

// SKY
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(220, 24, 16),
  new THREE.MeshBasicMaterial({
    color: 0x8bc4e7,
    side: THREE.BackSide
  })
);
scene.add(sky);

// GAME STATE
let playing = false;
let paused = false;
let score = 0;
let jumpVelocity = 0;
let grounded = true;
let yaw = 0;
let pitch = -0.2;

const keys = {};
const touch = {};
let nearest = null;

let audio;
let master;
let musicTimer;

function initAudio() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume();
    return;
  }

  audio = new AudioContext();
  master = audio.createGain();
  master.gain.value = Number(volume.value) / 100;
  master.connect(audio.destination);
  startMusic();
}

function sound(freq, duration = 0.15, type = 'sine') {
  if (!audio || !soundToggle()) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type;
  oscillator.frequency.value = freq;
  gain.gain.value = 0.12;
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audio.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

function soundToggle() {
  return document.querySelector('#sound').checked;
}

function startMusic() {
  if (musicTimer) clearInterval(musicTimer);

  if (!document.querySelector('#music').checked) return;

  const notes = [262, 330, 392, 330, 294, 349, 440];
  let n = 0;

  musicTimer = setInterval(() => {
    if (playing && !paused) sound(notes[n++ % notes.length], 0.6);
  }, 900);
}

// MOVEMENT
window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'Space' && !e.repeat) jump();
  if (e.code === 'KeyE' && !e.repeat) harvest();

  if (e.code.startsWith('Arrow') || e.code === 'Space') {
    e.preventDefault();
  }

  if (e.code === 'Escape' && playing && !paused) pauseGame();
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

document.querySelectorAll('[data-dir]').forEach(button => {
  const direction = button.dataset.dir;

  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    touch[direction] = true;
    button.setPointerCapture(e.pointerId);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => {
    button.addEventListener(event, () => {
      touch[direction] = false;
    });
  });
});

// CAMERA
let dragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointerup', () => dragging = false);

window.addEventListener('pointermove', e => {
  if (!dragging || !playing || paused) return;

  const sensitivity = Number(
    document.querySelector('#sensitivity').value
  ) / 100;

  yaw -= (e.clientX - lastX) * 0.004 * sensitivity;
  pitch = THREE.MathUtils.clamp(
    pitch + (e.clientY - lastY) * 0.003 * sensitivity,
    -0.65, 0.2
  );

  lastX = e.clientX;
  lastY = e.clientY;
});

// TOUCH CAMERA
let touchCameraId = null;

renderer.domElement.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) return;
  touchCameraId = e.touches[0].identifier;
  lastX = e.touches[0].clientX;
  lastY = e.touches[0].clientY;
}, { passive: true });

renderer.domElement.addEventListener('touchmove', e => {
  if (touchCameraId === null) return;

  const t = [...e.touches].find(
    t => t.identifier === touchCameraId
  );
  if (!t) return;

  const sensitivity = Number(
    document.querySelector('#sensitivity').value
  ) / 100;

  yaw -= (t.clientX - lastX) * 0.004 * sensitivity;
  pitch = THREE.MathUtils.clamp(
    pitch + (t.clientY - lastY) * 0.003 * sensitivity,
    -0.65, 0.2
  );

  lastX = t.clientX;
  lastY = t.clientY;
}, { passive: true });

renderer.domElement.addEventListener('touchend', () => {
  touchCameraId = null;
}, { passive: true });

function jump() {
  if (!playing || paused || !grounded) return;
  initAudio();
  jumpVelocity = 7;
  grounded = false;
  sound(420, 0.2, 'triangle');
}

function harvest() {
  if (!playing || paused) return;

  initAudio();

  if (!nearest) {
    showMessage('Dekati pohon sawit terlebih dahulu!');
    return;
  }

  if (!nearest.available) return;

  nearest.available = false;
  nearest.marker.visible = false;

  score++;
  document.querySelector('#score').textContent = score;

  sound(600, 0.2, 'triangle');
  setTimeout(() => sound(800, 0.2), 120);

  showMessage('TBS berhasil dipanen! +1');
}

function showMessage(message) {
  const el = document.querySelector('#message');
  el.textContent = message;
}

function update(dt) {
  if (!playing || paused) return;

  let x = 0;
  let z = 0;

  if (keys.KeyW || keys.ArrowUp || touch.up) z--;
  if (keys.KeyS || keys.ArrowDown || touch.down) z++;
  if (keys.KeyA || keys.ArrowLeft || touch.left) x--;
  if (keys.KeyD || keys.ArrowRight || touch.right) x++;

  const length = Math.hypot(x, z);

  if (length > 0) {
    x /= length;
    z /= length;

    const speed = 7;
    const dx = (x * Math.cos(yaw) + z * Math.sin(yaw)) * speed;
    const dz = (-x * Math.sin(yaw) + z * Math.cos(yaw)) * speed;

    player.position.x += dx * dt;
    player.position.z += dz * dt;

    player.rotation.y = Math.atan2(dx, dz);
  }

  // River collision
  if (player.position.x > 11 && player.position.x < 25) {
    player.position.x = player.position.x < 18 ? 11 : 25;
  }

  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -95, 95
  );
  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -95, 95
  );

  // Jump physics
  jumpVelocity -= 18 * dt;
  player.position.y += jumpVelocity * dt;

  if (player.position.y <= 0) {
    player.position.y = 0;
    jumpVelocity = 0;
    grounded = true;
  }

  // Camera follows player
  const desired = new THREE.Vector3(
    player.position.x - Math.sin(yaw) * 8,
    player.position.y + 3.6 + pitch * 5,
    player.position.z - Math.cos(yaw) * 8
  );

  camera.position.lerp(desired, 0.12);
  camera.lookAt(
    player.position.x,
    player.position.y + 1.2,
    player.position.z
  );

  // Find closest harvestable bunch
  nearest = null;
  let distance = 3.2;

  for (const bunch of bunches) {
    if (!bunch.available) continue;

    const d = Math.hypot(
      player.position.x - bunch.x,
      player.position.z - bunch.z
    );

    if (d < distance) {
      distance = d;
      nearest = bunch;
    }
  }

  document.querySelector('#message').textContent =
    nearest
      ? 'Tandan siap dipanen • tekan E / PANEN'
      : 'WASD untuk bergerak • Space untuk lompat';
}

// BUTTONS
function pauseGame() {
  paused = true;
  document.querySelector('#pauseMenu').classList.remove('hidden');
}

document.querySelector('#startBtn').onclick = () => {
  initAudio();
  playing = true;
  paused = false;
  document.querySelector('#mainMenu').classList.add('hidden');
  document.querySelector('#hud').classList.remove('hidden');
};

document.querySelector('#settingsBtn').onclick = () => {
  document.querySelector('#mainMenu').classList.add('hidden');
  document.querySelector('#settingsMenu').classList.remove('hidden');
};

document.querySelector('#backBtn').onclick = () => {
  document.querySelector('#settingsMenu').classList.add('hidden');
  document.querySelector('#mainMenu').classList.remove('hidden');
};

document.querySelector('#pauseBtn').onclick = pauseGame;

document.querySelector('#resumeBtn').onclick = () => {
  paused = false;
  document.querySelector('#pauseMenu').classList.add('hidden');
};

document.querySelector('#homeBtn').onclick = () => {
  paused = false;
  playing = false;
  document.querySelector('#pauseMenu').classList.add('hidden');
  document.querySelector('#hud').classList.add('hidden');
  document.querySelector('#mainMenu').classList.remove('hidden');
};

document.querySelector('#jumpBtn').addEventListener(
  'pointerdown', e => {
    e.preventDefault();
    jump();
  }
);

document.querySelector('#harvestBtn').addEventListener(
  'pointerdown', e => {
    e.preventDefault();
    harvest();
  }
);

document.querySelector('#music').onchange = startMusic;

document.querySelector('#volume').oninput = e => {
  if (master) master.gain.value = Number(e.target.value) / 100;
};

document.querySelector('#quality').onchange = e => {
  const q = e.target.value;
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, q === 'high' ? 2 : q === 'medium' ? 1.4 : 1)
  );
  renderer.shadowMap.enabled = q !== 'low';
  sun.shadow.mapSize.setScalar(q === 'high' ? 2048 : q === 'medium' ? 1024 : 512);
  sun.shadow.needsUpdate = true;
};

// RENDER LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  update(dt);

  const t = clock.elapsedTime;
  water.position.y = 0.1 + Math.sin(t * 1.5) * 0.025;

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

camera.position.set(0, 5, 9);
camera.lookAt(0, 1, 0);

animate();
                          
