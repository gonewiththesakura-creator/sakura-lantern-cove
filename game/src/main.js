// Bootstrap entrypoint for Lantern Cove: Golden Tide.

import { LanternCoveGame } from './game.js';

const canvas = document.getElementById('cove-canvas');
if (canvas) {
  window.__lanternCove = new LanternCoveGame(canvas);
}
