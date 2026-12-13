// Calidad: start-up. Loads the saved data, wires up the listeners, and draws
// the first screen. The pure logic and the meal database live in src/engine/.

import * as E from '../engine/index.js';
import { today } from './helpers.js';
import { S, load } from './store.js';
import { render } from './views.js';

import './events.js';   // taps, typing, keys, a new day
import './updates.js';  // service worker and update banner

S.state = load();
S.lastToday = today();
// For checking the app from the browser console (and the test scripts).
window.CalidadEngine = E;

render();
