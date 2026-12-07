import { Engine } from './engine.js';
import { Game } from './game.js';
const engine = new Engine(document.getElementById('game'));
new Game(engine);
engine.start();
