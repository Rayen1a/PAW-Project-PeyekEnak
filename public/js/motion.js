/**
 * Peyek Enak Motion Controller
 * - Global Skeleton Loading (hanya tampil jika navigasi > 280ms)
 * - Button Morph Helper (normal -> loading -> success)
 */
(function () {
  // 1. Injeksi Skeleton Overlay ke body (aman meski motion.css belum dimuat)
  function ensureSkeletonOverlay() {
    if (document.getElementById('global-skeleton-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'global-skeleton-overlay';
    overlay.className = 'hidden';
    overlay.style.display = 'none';
    overlay.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-6">
        <div class="h-10 w-64 skeleton-shimmer"></div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white p-4 rounded-xl border space-y-3 shadow-sm">
            <div class="h-44 w-full skeleton-shimmer"></div>
            <div class="h-5 w-3/4 skeleton-shimmer"></div>
            <div class="h-4 w-1/2 skeleton-shimmer"></div>
            <div class="h-10 w-full skeleton-shimmer"></div>
          </div>
          <div class="bg-white p-4 rounded-xl border space-y-3 shadow-sm">
            <div class="h-44 w-full skeleton-shimmer"></div>
            <div class="h-5 w-2/3 skeleton-shimmer"></div>
            <div class="h-4 w-1/2 skeleton-shimmer"></div>
            <div class="h-10 w-full skeleton-shimmer"></div>
          </div>
          <div class="bg-white p-4 rounded-xl border space-y-3 shadow-sm">
            <div class="h-44 w-full skeleton-shimmer"></div>
            <div class="h-5 w-4/5 skeleton-shimmer"></div>
            <div class="h-4 w-1/3 skeleton-shimmer"></div>
            <div class="h-10 w-full skeleton-shimmer"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  let skeletonTimer = null;

  function scheduleSkeleton() {
    ensureSkeletonOverlay();
    clearTimeout(skeletonTimer);
    // Jeda 280ms supaya koneksi cepat tidak berkedip
    skeletonTimer = setTimeout(() => {
      const overlay = document.getElementById('global-skeleton-overlay');
      if (overlay) {
        overlay.style.display = '';
        overlay.classList.remove('hidden');
        overlay.classList.add('is-visible');
      }
    }, 280);
  }

  function hideSkeleton() {
    clearTimeout(skeletonTimer);
    const overlay = document.getElementById('global-skeleton-overlay');
    if (overlay) {
      overlay.classList.remove('is-visible');
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
    }
  }

  // Aktifkan skeleton pada klik tautan internal
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('http') ||
      link.hasAttribute('download') ||
      link.target === '_blank'
    ) {
      return;
    }
    scheduleSkeleton();
  });

  // Aktifkan skeleton saat submit form biasa (bukan form morph AJAX)
  document.addEventListener('submit', (e) => {
    const form = e.target;
    const morphBtn = form.querySelector('.btn-morph');
    if (morphBtn) {
      setButtonMorph(morphBtn, 'loading');
    }
    if (!form.hasAttribute('data-no-skeleton')) {
      scheduleSkeleton();
    }
  });

  // Pastikan skeleton hilang saat kembali dari cache (bfcache)
  window.addEventListener('pageshow', hideSkeleton);
  window.addEventListener('DOMContentLoaded', () => {
    ensureSkeletonOverlay();
    hideSkeleton();
  });

  // 2. Helper Button Morph untuk dipakai di halaman lain (cart, chat, form)
  function setButtonMorph(btn, state) {
    if (!btn) return;
    btn.classList.remove('is-loading', 'is-success');
    if (state === 'loading') btn.classList.add('is-loading');
    if (state === 'success') btn.classList.add('is-success');
  }

  window.PeyekMotion = {
    setButtonMorph,
    scheduleSkeleton,
    hideSkeleton
  };
})();