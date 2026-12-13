// Bootstrap entrypoint for Sunglass Reef: Driftboat, Current Ribbons & Weigh-Scale.

import { SunglassReefGame } from './game.js';

const canvas = document.getElementById('reef-canvas');
if (canvas) {
  window.__sunglassReef = new SunglassReefGame(canvas);
}
