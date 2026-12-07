import * as THREE from 'three';

// Perfiles de calidad: se aplican en vivo desde Configuración (etapa 10).
export const QUALITY = {
  low:  { pixelRatio: 1,   shadows: false, far: 60 },
  mid:  { pixelRatio: 1.5, shadows: true,  far: 90 },
  high: { pixelRatio: 2,   shadows: true,  far: 130 }
};

export class Engine {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
    this.clock = new THREE.Clock();
    this.updaters = [];
    this.scene = null;
    this.setQuality('mid');
    addEventListener('resize', () => this.resize());
    this.resize();
  }
  setQuality(level) {
    this.quality = QUALITY[level] || QUALITY.mid;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality.pixelRatio));
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.camera.far = this.quality.far;
    this.camera.updateProjectionMatrix();
  }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  setScene(sceneObj) {
    this.scene = sceneObj;
    this.updaters = [];
  }
  onUpdate(fn) { this.updaters.push(fn); }
  start() {
    let frames = 0, acc = 0;
    const fpsEl = document.getElementById('fps');
    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.updaters.forEach(fn => fn(dt));
      if (this.scene) this.renderer.render(this.scene, this.camera);
      frames++; acc += dt;
      if (acc >= 0.5) { fpsEl.textContent = 'FPS ' + Math.round(frames / acc); frames = 0; acc = 0; }
    };
    loop();
  }
}
