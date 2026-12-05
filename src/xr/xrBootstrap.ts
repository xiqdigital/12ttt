import * as xb from 'xrblocks';

import type {CatalogStore} from '../store/CatalogStore.ts';
import {CinemaHubScene} from './CinemaHubScene.ts';

let initialized = false;
let initializingPromise: Promise<void> | null = null;
let simulatorStarted = false;
let exitBar: HTMLButtonElement | null = null;

function ensureExitBar(): void {
  if (exitBar) return;
  const btn = document.createElement('button');
  btn.id = 'cv-xr-exit-bar';
  btn.type = 'button';
  btn.textContent = '✕ Back to Website';
  btn.addEventListener('click', () => {
    void exitXrCinema();
  });
  document.body.appendChild(btn);
  exitBar = btn;
}

export async function enterXrCinema(store: CatalogStore): Promise<void> {
  ensureExitBar();
  document.body.classList.add('xr-active');

  if (!initialized) {
    if (!initializingPromise) {
      initializingPromise = (async () => {
        const options = new xb.Options();
        options.xrButton.enabled = false;
        options.setAppTitle('CineVault XR');
        options.setAppDescription(
          'Spatial dark-mode theater for Movies, Web Series, TV Series, and Anime.',
        );

        const scene = new CinemaHubScene(store);
        xb.add(scene);
        await xb.init(options);
        initialized = true;
      })();
    }
    try {
      await initializingPromise;
    } catch (error) {
      initializingPromise = null;
      document.body.classList.remove('xr-active');
      throw error;
    }
  }

  xb.core.resume();

  if (xb.core.webXRSessionManager?.isXRSupported()) {
    xb.core.webXRSessionManager.startSession();
    return;
  }

  if (!simulatorStarted) {
    simulatorStarted = true;
    try {
      await xb.core.startSimulator();
    } catch {
      // Simulator may already be auto-started by xb.init()
    }
  }
}

export async function exitXrCinema(): Promise<void> {
  document.body.classList.remove('xr-active');
  if (initialized) {
    xb.core.pause();
    const mgr = xb.core.webXRSessionManager;
    if (mgr?.currentSession) {
      try {
        await mgr.endSession();
      } catch {
        // Ignore session already ended
      }
    }
  }
}
