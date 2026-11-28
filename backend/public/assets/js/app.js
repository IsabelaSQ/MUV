// Ponto de entrada do site MUV.
import { loadUser } from './core/state.js';
import { initRouter, render } from './core/router.js';
import { initModal } from './core/ui.js';

initModal();
initRouter();
await loadUser();
await render();
