import { Engine } from './engine.js';
import { loadLevel } from './scene-manager.js';

const engine = new Engine(document.getElementById('game'));
document.getElementById('btn-start').addEventListener('click', () => {
  loadLevel(engine, 'test');
  document.getElementById('menu').classList.add('hidden');
});
engine.start();
