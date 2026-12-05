import {catalogStore} from './store/CatalogStore.ts';
import {WebPortal} from './web/WebPortal.ts';

let xrOpening = false;

async function handleEnterXr(): Promise<void> {
  if (xrOpening) return;
  xrOpening = true;
  const triggerBtn = document.getElementById(
    'cv-enter-xr-btn',
  ) as HTMLButtonElement | null;
  const prevLabel = triggerBtn?.textContent ?? '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Loading XR...';
  }
  try {
    const {enterXrCinema} = await import('./xr/xrBootstrap.ts');
    await enterXrCinema(catalogStore);
  } catch (error) {
    console.error('Could not launch XR Cinema:', error);
    document.body.classList.remove('xr-active');
    const toast = document.getElementById('cv-toast');
    if (toast) {
      toast.textContent =
        'XR Cinema requires WebGL support in this browser. Web catalog remains active.';
      toast.classList.add('is-visible');
      window.setTimeout(() => toast.classList.remove('is-visible'), 3500);
    }
  } finally {
    xrOpening = false;
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = prevLabel || 'Enter XR Cinema';
    }
  }
}

function boot(): void {
  const portal = new WebPortal(catalogStore, () => {
    void handleEnterXr();
  });
  portal.mount();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, {once: true});
} else {
  boot();
}
