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
      scale: 1.32,
      spread: 1.38,
      hoverEffect: 'focus',
      intro: true,
      mouseInteraction: true,
      pulseOnClick: true,
      glow: 0.68,
      brightness: 0.85,
      vignette: 0,
      grain: 0.04
    });
  }

  const REPO_API_BASE = 'https://api.github.com/repos/saurabh222007/sumic';
  const FALLBACK_RELEASE_URL = 'https://github.com/saurabh222007/sumic/releases/latest';
  // Paste deployed Cloudflare Worker URL from e:\music\sumic-stats-worker (e.g. https://sumic-stats.<you>.workers.dev)
  const STATS_BASE_URL = 'https://sumic-stats.vforfree91.workers.dev';
  let latestDownloadUrl = FALLBACK_RELEASE_URL;

  function setUser(user) {
    localStorage.setItem('sumic_user', JSON.stringify(user));
    document.body.classList.add('fade-leaving');
    setTimeout(() => {
      window.location.href = '/';
    }, 180);
  }

  const tryWebBtn = document.getElementById('tryWebBtn');

  if (tryWebBtn) {
    tryWebBtn.addEventListener('click', () => {
      let existing = null;
      try {
        existing = JSON.parse(localStorage.getItem('sumic_user') || 'null');
      } catch {
        existing = null;
      }
      if (existing) {
        document.body.classList.add('fade-leaving');
        setTimeout(() => { window.location.href = '/'; }, 160);
      } else {
        setUser({ name: 'Guest', email: '', guest: true });
      }
    });
  }

  function initPromoVideoControl() {
    const video = document.getElementById('promoVideo');
    if (!video) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
    }
  }

  // Exact Android RotatingText handwriting write-on reveal next to Sumic's "c"
  function initBrandCycle() {
    const el = document.getElementById('heroBrandCycle');
    if (!el) return;
    const words = ['Music', 'Feel', 'Tracks', 'Playlists', 'Vibes'];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = words[0];
      el.classList.add('written');
      return;
    }

    let idx = 0;
    const runWord = () => {
      const word = words[idx];
      el.textContent = word;
      el.classList.remove('written', 'fading');
      // Force reflow so write-on restarts cleanly from left pen edge
      void el.offsetWidth;
      const writeMs = Math.min(1250, Math.max(620, word.length * 145));
      el.style.setProperty('--write-ms', `${writeMs}ms`);
      el.classList.add('written');

      setTimeout(() => {
        el.classList.add('fading');
        setTimeout(() => {
          idx = (idx + 1) % words.length;
          runWord();
        }, 400);
      }, writeMs + 1800);
    };

    runWord();
  }

  function applyDownloadUrl(url, tag) {
    latestDownloadUrl = url || FALLBACK_RELEASE_URL;
    const el = document.getElementById('apkDownloadBtn');
    if (el) el.href = latestDownloadUrl;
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
    } catch {
      // Keep fallback GitHub card values
    }
  }

  const apkBtn = document.getElementById('apkDownloadBtn');
  if (apkBtn) {
    apkBtn.addEventListener('click', async (e) => {
      if (latestDownloadUrl === FALLBACK_RELEASE_URL) {
        e.preventDefault();
        await fetchLatestApk();
        window.open(latestDownloadUrl, '_blank', 'noopener');
      }
    });
  }

  async function fetchInstallStats() {
    const installsEl = document.getElementById('realInstallsCount');
    const downloadsEl = document.getElementById('totalDownloadsCount');
    const base = STATS_BASE_URL.trim().replace(/\/$/, '');

    if (base) {
      try {
        const res = await fetch(`${base}/stats`);
        if (res.ok) {
          const data = await res.json();
          if (installsEl && typeof data.installs === 'number') {
            installsEl.textContent = data.installs.toLocaleString();
          }
          if (downloadsEl && typeof data.downloads === 'number') {
            downloadsEl.textContent = data.downloads.toLocaleString();
            return;
          }
        }
      } catch {
        // Fall through to GitHub downloads fallback
      }
    }

    try {
      const res = await fetch(`${REPO_API_BASE}/releases`);
      if (!res.ok) return;
      const releases = await res.json();
      if (!Array.isArray(releases)) return;
      const total = releases.reduce((sum, r) => (
        sum + (r.assets || []).reduce((s, a) => (
          a?.name?.endsWith('.apk') ? s + Number(a.download_count || 0) : s
        ), 0)
      ), 0);
      if (downloadsEl) downloadsEl.textContent = total.toLocaleString();
    } catch {
      // Keep fallback placeholders
    }
  }

  initPromoVideoControl();
  initBrandCycle();
  fetchLatestApk();
  fetchGitHubRepoInfo();
  fetchInstallStats();
})();
