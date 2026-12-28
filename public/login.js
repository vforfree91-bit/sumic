import { initGhostFibers } from './ghost-fibers.js';

(function () {
  'use strict';

  const fibersEl = document.getElementById('ghostFibersBg');
  if (fibersEl) {
    initGhostFibers(fibersEl, {
      glowColor: '#ffffff',
      lineColor: '#ffffff',
      secondaryColor: '#555555',
      layers: 3,
      twist: 1.2,
      threads: 72,
      fiberStyle: 'dots',
      depthOfField: 0.85,
      hoverEffect: 'focus',
      intro: true,
      mouseInteraction: true,
      pulseOnClick: true,
      glow: 0.42,
      brightness: 0.56,
      vignette: 0.5,
      grain: 0.045
    });
  }

  const REPO_API_BASE = 'https://api.github.com/repos/saurabh222007/sumic';
  const FALLBACK_RELEASE_URL = 'https://github.com/saurabh222007/sumic/releases/latest';
  let latestDownloadUrl = FALLBACK_RELEASE_URL;

  function setUser(user) {
    localStorage.setItem('sumic_user', JSON.stringify(user));
    document.body.classList.add('fade-leaving');
    setTimeout(() => {
      window.location.href = '/';
    }, 180);
  }

  const loginForm = document.getElementById('loginForm');
  const guestBtn = document.getElementById('guestBtn');
  const loginError = document.getElementById('loginError');
  const continueWebBtn = document.getElementById('continueWebBtn');

  if (continueWebBtn) {
    continueWebBtn.addEventListener('click', () => {
      const el = document.getElementById('userName');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('userName');
      const emailInput = document.getElementById('userEmail');
      const name = nameInput?.value?.trim();
      const email = emailInput?.value?.trim();
      if (!name && !email) {
        if (loginError) {
          loginError.textContent = 'Enter a name or email, or continue as a guest.';
        }
        nameInput?.focus();
        return;
      }
      if (loginError) loginError.textContent = '';
      setUser({ name: name || 'Guest', email: email || '', guest: !email });
    });
  }

  if (guestBtn) {
    guestBtn.addEventListener('click', () => {
      setUser({ name: 'Guest', email: '', guest: true });
    });
  }

  function initPromoVideoControl() {
    const video = document.getElementById('promoVideo');
    const toggleBtn = document.getElementById('promoPlayToggle');
    const pauseIcon = document.getElementById('promoToggleIconPause');
    const playIcon = document.getElementById('promoToggleIconPlay');
    const toggleLabel = document.getElementById('promoToggleLabel');
    if (!video || !toggleBtn) return;

    const syncToggleUi = (isPaused) => {
      toggleBtn.setAttribute('aria-pressed', String(isPaused));
      toggleBtn.setAttribute('aria-label', isPaused ? 'Play promo video' : 'Pause promo video');
      if (pauseIcon) {
        if (isPaused) pauseIcon.setAttribute('hidden', '');
        else pauseIcon.removeAttribute('hidden');
      }
      if (playIcon) {
        if (isPaused) playIcon.removeAttribute('hidden');
        else playIcon.setAttribute('hidden', '');
      }
      if (toggleLabel) toggleLabel.textContent = isPaused ? 'Play' : 'Pause';
    };

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      video.pause();
      syncToggleUi(true);
    }

    video.addEventListener('play', () => syncToggleUi(false));
    video.addEventListener('pause', () => syncToggleUi(true));

    toggleBtn.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }

  // Cycling label below Sumic: Tracks -> Playlists -> Synced lyrics
  function initBrandCycle() {
    const el = document.getElementById('heroBrandCycle');
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const words = ['Tracks', 'Playlists', 'Synced lyrics'];
    let idx = 0;

    setInterval(() => {
      el.classList.add('switching');
      setTimeout(() => {
        idx = (idx + 1) % words.length;
        el.textContent = words[idx];
        el.classList.remove('switching');
      }, 180);
    }, 2400);
  }

  function applyDownloadUrl(url, tag) {
    latestDownloadUrl = url || FALLBACK_RELEASE_URL;
    ['apkDownloadBtn', 'navGetAppBtn'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = latestDownloadUrl;
    });
    if (tag) {
      const versionEl = document.getElementById('apkVersionTag');
      if (versionEl) versionEl.textContent = tag;
    }
  }

  async function fetchLatestApk() {
    try {
      const response = await fetch(`${REPO_API_BASE}/releases/latest`);
      if (!response.ok) return;
      const data = await response.json();
      if (!data) return;
      const apkAsset = Array.isArray(data.assets)
        ? data.assets.find(a => a.name && a.name.endsWith('.apk'))
        : null;
      const targetUrl = apkAsset?.browser_download_url || data.html_url || FALLBACK_RELEASE_URL;
      applyDownloadUrl(targetUrl, data.tag_name || '');
    } catch {
      // Keep fallback release URL
    }
  }

  async function fetchGitHubRepoInfo() {
    try {
      const response = await fetch(REPO_API_BASE);
      if (!response.ok) return;
      const data = await response.json();
      if (!data) return;

      const starEl = document.getElementById('ghStarCount');
      if (starEl && typeof data.stargazers_count === 'number') {
        starEl.textContent = data.stargazers_count.toLocaleString();
      }

      const descEl = document.getElementById('ghRepoDesc');
      const cleanedDesc = (data.description || '').trim();
      if (descEl && cleanedDesc.length > 20) {
        descEl.textContent = cleanedDesc;
      }
    } catch {
      // Keep fallback GitHub card values
    }
  }

  ['apkDownloadBtn', 'navGetAppBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', async (e) => {
      if (latestDownloadUrl === FALLBACK_RELEASE_URL) {
        e.preventDefault();
        await fetchLatestApk();
        window.open(latestDownloadUrl, '_blank', 'noopener');
      }
    });
  });

  initPromoVideoControl();
  initBrandCycle();
  fetchLatestApk();
  fetchGitHubRepoInfo();
})();
