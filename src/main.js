import {
  AnimationMixer,
  Box3,
  DirectionalLight,
  GridHelper,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const canvas = document.getElementById("stage");
const clipsEl = document.getElementById("clips");
const toggleBtn = document.getElementById("toggle");
const statusEl = document.getElementById("status");

const scene = new Scene();
scene.add(new HemisphereLight(0xffffff, 0x7d7771, 2.4));

const key = new DirectionalLight(0xffffff, 2.2);
key.position.set(3, 5, 6);
scene.add(key);

const camera = new PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.01, 100);
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

let mixer = null;
let clips = [];
let activeClip = null;
let playing = true;

function playClip(name) {
  const clip = clips.find((c) => c.name === name);
  if (!clip || !mixer) return;
  activeClip = clip.name;
  mixer.stopAllAction();
  mixer.clipAction(clip).reset().play();
  for (const btn of clipsEl.querySelectorAll("button")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.clip === activeClip));
  }
  statusEl.textContent = `Playing ${activeClip} (${clip.duration.toFixed(1)}s) | Keys 1-${clips.length} switch clips, drag to orbit`;
}

function updateToggleLabel() {
  toggleBtn.textContent = playing ? "Pause" : "Play";
}

toggleBtn.addEventListener("click", () => {
  playing = !playing;
  updateToggleLabel();
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    playing = !playing;
    updateToggleLabel();
    return;
  }
  const index = Number(event.key) - 1;
  if (Number.isInteger(index) && index >= 0 && index < clips.length) {
    playClip(clips[index].name);
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

const gltf = await new GLTFLoader().loadAsync("/models/orbit.glb");
scene.add(gltf.scene);

// Frame the camera from the character's actual bounds so replacing orbit.glb works automatically.
const bounds = new Box3().setFromObject(gltf.scene, true);
const center = bounds.getCenter(new Vector3());
const height = Math.max(bounds.getSize(new Vector3()).y, 0.5);
camera.position.set(center.x + height * 0.65, center.y + height * 0.4, center.z + height * 2.5);
controls.target.copy(center);
controls.update();

const grid = new GridHelper(height * 4, 20);
grid.position.y = bounds.min.y - 0.002;
grid.material.transparent = true;
grid.material.opacity = 0.24;
scene.add(grid);

mixer = new AnimationMixer(gltf.scene);
clips = gltf.animations;

for (const clip of clips) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.dataset.clip = clip.name;
  btn.textContent = clip.name;
  btn.addEventListener("click", () => playClip(clip.name));
  clipsEl.appendChild(btn);
}

if (clips.length > 0) {
  const preferred = clips.find((c) => c.name === "Wave") ?? clips[0];
  playClip(preferred.name);
} else {
  statusEl.textContent = "Loaded static GLB (no animation clips)";
}

let previous;
renderer.setAnimationLoop((now) => {
  const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1);
  previous = now;
  if (playing && mixer) mixer.update(delta);
  controls.update();
  renderer.render(scene, camera);
});
