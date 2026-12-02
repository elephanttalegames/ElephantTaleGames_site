// Shared Default Content Schema & Storage Engine for ElephantTale Games (Variant 3)
// Uses IndexedDB (high capacity for uploaded images) with localStorage fallback.

window.ELEPHANTTALE_STORAGE_KEY = 'elephanttale_v3_cms_v1';
window.ELEPHANTTALE_DB_NAME = 'elephanttale_v3_db';
window.ELEPHANTTALE_DB_STORE = 'cms';

window.ELEPHANTTALE_DEFAULT_CONTENT = {
  brand: {
    siteTitle: 'ElephantTale Games — Casual Mobile Games',
    studioFooter: '© 2026 ElephantTale Games',
    privacyUrl: 'https://elephanttalegames.com/privacy-policy.html',
    termsUrl: 'https://elephanttalegames.com/terms.html',
  },
  hero: {
    tag: 'ELEPHANTTALE GAMES · MOBILE STUDIO',
    headlineStart: 'Playful physics.',
    headlineHighlight: 'Pocket worlds.',
    lead: 'We build bright, punchy casual mobile games where every bounce, tap, and village upgrade feels alive.',
    primaryCtaText: 'Explore Games ↓',
    secondaryCtaText: 'Contact Studio',
    backgroundImage: 'assets/hero-elephanttale.png',
    tintOpacity: 85,
    tintMode: 'directional',
  },
  ticker: [
    'CROWN WILL OUT NOW ON ANDROID',
    'COZY COVE IN DEVELOPMENT',
    'CLOUD HOPPER PROTOTYPE',
    'BUILT FOR EVERYDAY PLAY',
  ],
  gamesSection: {
    kicker: '02 · GAME CATALOGUE',
    heading: 'Three worlds in motion.',
  },
  games: [
    {
      id: 'crown-will',
      title: 'Crown Will',
      status: 'RELEASED · ANDROID',
      description:
        'Aim, shoot, and bounce your way through thrilling Plinko-style challenges as you collect taxes, build powerful villages, and outsmart players from around the world.',
      image: 'assets/crown-will-art.jpg',
      theme: 'gold',
      tags: ['Plinko Physics', 'Village Strategy', 'Global Rivals'],
      actionType: 'link',
      ctaText: 'Get it on Google Play ↗',
      ctaUrl: 'https://play.google.com/store/apps/details?id=com.ElephantTale.CrownWill',
    },
    {
      id: 'cozy-cove',
      title: 'Cozy Cove',
      status: 'IN DEVELOPMENT · COZY SIM',
      description:
        'Build a sunlit coastal boardwalk, serve starry treats to charming animal regulars, and unlock relaxing seaside nooks at your own pace.',
      image: 'assets/game-cozy-cove.jpg',
      theme: 'mint',
      tags: ['Island Builder', 'No Timers', 'Offline Ready'],
      actionType: 'coming-soon',
      ctaText: 'Coming Soon',
      ctaUrl: '',
    },
    {
      id: 'cloud-hopper',
      title: 'Cloud Hopper',
      status: 'PROTOTYPE · ARCADE',
      description:
        'One-thumb rhythm leaping across glowing rainbow clouds. Time each bounce, thread golden star rings, and race twilight comets.',
      image: 'assets/game-cloud-hopper.jpg',
      theme: 'magenta',
      tags: ['One-Thumb Arcade', 'Rhythm Arcs', '60 FPS'],
      actionType: 'coming-soon',
      ctaText: 'Coming Soon',
      ctaUrl: '',
    },
  ],
  contact: {
    kicker: '03 · CONTACT US',
    email: 'elephanttalegames@gmail.com',
    socials: [
      {
        platform: 'google-play',
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.ElephantTale.CrownWill',
        colorClass: 'soc-gold',
      },
      {
        platform: 'discord',
        label: 'Discord',
        url: '#',
        colorClass: 'soc-cyan',
      },
      {
        platform: 'instagram',
        label: 'Instagram',
        url: '#',
        colorClass: 'soc-coral',
      },
      {
        platform: 'x',
        label: 'X / Twitter',
        url: '#',
        colorClass: 'soc-mint',
      },
      {
        platform: 'facebook',
        label: 'Facebook',
        url: '#',
        colorClass: 'soc-magenta',
      },
    ],
  },
};

window.cloneCmsData = function cloneCmsData(data) {
  return JSON.parse(JSON.stringify(data));
};

window.mergeCmsContent = function mergeCmsContent(parsed) {
  const fallback = window.cloneCmsData(window.ELEPHANTTALE_DEFAULT_CONTENT);
  if (!parsed || typeof parsed !== 'object') return fallback;
  return {
    brand: { ...fallback.brand, ...(parsed.brand || {}) },
    hero: { ...fallback.hero, ...(parsed.hero || {}) },
    ticker: Array.isArray(parsed.ticker) && parsed.ticker.length ? parsed.ticker : fallback.ticker,
    gamesSection: { ...fallback.gamesSection, ...(parsed.gamesSection || {}) },
    games: Array.isArray(parsed.games) ? parsed.games : fallback.games,
    contact: {
      ...fallback.contact,
      ...(parsed.contact || {}),
      socials: Array.isArray(parsed.contact?.socials) ? parsed.contact.socials : fallback.contact.socials,
    },
  };
};

window.loadCmsContent = function loadCmsContent() {
  const fallback = window.cloneCmsData(window.ELEPHANTTALE_DEFAULT_CONTENT);
  try {
    const raw = localStorage.getItem(window.ELEPHANTTALE_STORAGE_KEY);
    if (!raw) return fallback;
    return window.mergeCmsContent(JSON.parse(raw));
  } catch {
    return fallback;
  }
};

window.openCmsDb = function openCmsDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(window.ELEPHANTTALE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(window.ELEPHANTTALE_DB_STORE)) {
        db.createObjectStore(window.ELEPHANTTALE_DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

window.loadCmsContentAsync = async function loadCmsContentAsync() {
  try {
    const db = await window.openCmsDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(window.ELEPHANTTALE_DB_STORE, 'readonly');
      const req = tx.objectStore(window.ELEPHANTTALE_DB_STORE).get('content');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record && typeof record === 'object') {
      return window.mergeCmsContent(record);
    }
  } catch {
    // Fall back to localStorage / defaults
  }
  return window.loadCmsContent();
};

window.saveCmsContentAsync = async function saveCmsContentAsync(data) {
  let savedToIdb = false;
  let savedToLs = false;

  try {
    const db = await window.openCmsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(window.ELEPHANTTALE_DB_STORE, 'readwrite');
      tx.objectStore(window.ELEPHANTTALE_DB_STORE).put(window.cloneCmsData(data), 'content');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    savedToIdb = true;
  } catch {
    savedToIdb = false;
  }

  try {
    localStorage.setItem(window.ELEPHANTTALE_STORAGE_KEY, JSON.stringify(data));
    savedToLs = true;
  } catch {
    // If localStorage is full (5 MB cap), remove stale entry so IndexedDB remains authoritative
    try {
      localStorage.removeItem(window.ELEPHANTTALE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  if (!savedToIdb && !savedToLs) {
    throw new Error('Unable to persist content');
  }
  return { savedToIdb, savedToLs };
};

window.clearCmsContentAsync = async function clearCmsContentAsync() {
  try {
    localStorage.removeItem(window.ELEPHANTTALE_STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    const db = await window.openCmsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(window.ELEPHANTTALE_DB_STORE, 'readwrite');
      tx.objectStore(window.ELEPHANTTALE_DB_STORE).delete('content');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
};
