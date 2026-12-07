import * as THREE from 'three';

// Registro de escenarios: cada nivel futuro registra una función build(engine) -> THREE.Scene
const registry = new Map();
export function registerLevel(id, build) { registry.set(id, build); }

export function loadLevel(engine, id) {
  const build = registry.get(id);
  if (!build) throw new Error('Nivel no registrado: ' + id);
  const scene = build(engine);
  engine.setScene(scene);
  return scene;
}

// Escenario de prueba de la etapa 1: calle nocturna con niebla, luz y sombras.
registerLevel('test', (engine) => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0f14);
  scene.fog = new THREE.Fog(0x0a0f14, 8, 55);
  scene.add(new THREE.HemisphereLight(0x6677aa, 0x151a10, 0.5));
  const moon = new THREE.DirectionalLight(0x99aaff, 0.7);
  moon.position.set(15, 25, 10);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
  scene.add(moon);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x1c1f22, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ color: 0x884422 }));
  box.position.set(0, 1, -6);
  box.castShadow = true;
  scene.add(box);
  engine.camera.position.set(0, 1.7, 0);
  engine.onUpdate(dt => { box.rotation.y += dt; });
  return scene;
});
