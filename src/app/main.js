// Calidad: start-up. The meal database and guidance live in src/engine/;
// this draws them.

import * as E from '../engine/index.js';
import { loadTab } from './store.js';
import { render } from './views.js';

import './events.js';   // taps and keys
import './updates.js';  // service worker and automatic updates

loadTab();
// For checking the app from the browser console.
window.CalidadEngine = E;

render();
