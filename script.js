// Jitter-Free Interactions & Live Content Hydration

const navToggle = document.getElementById('navToggle');
const drawer = document.getElementById('drawer');

navToggle?.addEventListener('click', () => {
  const open = !drawer.hidden;
  drawer.hidden = open;
  navToggle.setAttribute('aria-expanded', String(!open));
});

document.querySelectorAll('.drawer-item').forEach((item) => {
  item.addEventListener('click', () => {
    drawer.hidden = true;
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

// Active nav tracking via IntersectionObserver + bottom check (zero scroll jitter)
const navLinks = document.querySelectorAll('.link');
const sectionTargets = ['home', 'games', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const ratios = new Map(sectionTargets.map((s) => [s.id, 0]));
let navLockUntil = 0;

function setActiveNav(id) {
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', link.dataset.section === id);
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (link.dataset.section) {
      navLockUntil = Date.now() + 650;
      setActiveNav(link.dataset.section);
    }
  });
});

function updateActiveNavFromViewport() {
  if (Date.now() < navLockUntil) return;

  const contactEl = document.getElementById('contact');
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
  if (atBottom && contactEl) {
    setActiveNav('contact');
    return;
  }

  if (contactEl) {
    const cr = contactEl.getBoundingClientRect();
    if (cr.top <= window.innerHeight * 0.68 && cr.bottom > 76) {
      setActiveNav('contact');
      return;
    }
  }

  let bestId = 'home';
  let bestRatio = -1;
  for (const [id, ratio] of ratios.entries()) {
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestId = id;
    }
  }
  setActiveNav(bestId);
}

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        ratios.set(entry.target.id, entry.intersectionRatio);
      });
      updateActiveNavFromViewport();
    },
    { rootMargin: '-76px 0px 0px 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
  );
  sectionTargets.forEach((el) => navObserver.observe(el));
}

window.addEventListener('scroll', updateActiveNavFromViewport, { passive: true });

// ======================================================
// Dynamic Content Renderer (synced with dashboard.html)
// ======================================================
const SOCIAL_SVG_PATHS = {
  'google-play': 'M3.2 2.5C3.1 2.7 3 3 3 3.4v17.2c0 .4.1.7.2.9L12.1 12 3.2 2.5ZM4.3 1.7l8.7 9.4 2.9-3L6.2 2.4C5.4 1.9 4.8 1.7 4.3 1.7Zm12.6 7-3 3.3 3 3.3 3.7-2.2c.9-.5.9-1.7 0-2.2l-3.7-2.2ZM4.3 22.3c.5 0 1.1-.2 1.9-.7l9.7-5.7-2.9-3-8.7 9.4Z',
  discord: 'M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.2.5a18 18 0 0 1 4.4 1.6 14.3 14.3 0 0 0-15.2 0A18 18 0 0 1 8.8 3.5L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9.1-.2 13.7.2 18.2a20 20 0 0 0 6 3l.8-1.3a13 13 0 0 1-2-.9l.5-.4a14.2 14.2 0 0 0 12.1 0l.5.4a13 13 0 0 1-2 .9l.8 1.3a20 20 0 0 0 6-3c.5-5.2-.8-9.7-2.6-13.8ZM8.5 15.4c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3Zm7 0c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3Z',
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm10 2H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3Zm-5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5Zm4.8-3.3a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1Z',
  x: 'M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L8.3 3.9H6.5L17.8 20Z',
  facebook: 'M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z',
  youtube: 'M21.6 7.2a3 3 0 0 0-2.1-2.1C17.6 4.6 12 4.6 12 4.6s-5.6 0-7.5.5A3 3 0 0 0 2.4 7.2 31.3 31.3 0 0 0 2 12a31.3 31.3 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 22 12a31.3 31.3 0 0 0-.4-4.8ZM10 15.2V8.8L15.8 12 10 15.2Z',
  website: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3.2a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8ZM12 4a13.7 13.7 0 0 1 2 4H10a13.7 13.7 0 0 1 2-4ZM4.3 14a7.9 7.9 0 0 1 0-4h3.5a16.5 16.5 0 0 0 0 4H4.3Zm.8 2h3.2a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16Zm3.2-8H5.1a8 8 0 0 1 4.6-3.6A15.7 15.7 0 0 0 8.3 8Zm3.7 12a13.7 13.7 0 0 1-2-4h4a13.7 13.7 0 0 1-2 4Zm2.4-6H9.6a14.4 14.4 0 0 1 0-4h4.8a14.4 14.4 0 0 1 0 4Zm-.1 5.6a15.7 15.7 0 0 0 1.4-3.6h3.2a8 8 0 0 1-4.6 3.6Zm1.9-5.6a16.5 16.5 0 0 0 0-4h3.5a7.9 7.9 0 0 1 0 4h-3.5Z',
};

const VALID_THEMES = new Set(['gold', 'mint', 'magenta', 'cyan', 'coral']);
const PAGE_CACHE_STAMP = Date.now();

function withCacheBust(url) {
  if (!url || /^(?:https?:|data:|blob:|mailto:)/i.test(url)) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}v=${PAGE_CACHE_STAMP}`;
}

function createSvgIcon(platform) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SOCIAL_SVG_PATHS[platform] || SOCIAL_SVG_PATHS.website);
  svg.appendChild(path);
  return svg;
}

function buildGameCard(game, idx) {
  const theme = VALID_THEMES.has(game.theme) ? game.theme : 'gold';
  const article = document.createElement('article');
  article.className = `spotlight-card theme-${theme}${idx % 2 === 1 ? ' spotlight-reverse' : ''}`;

  const artSrc = withCacheBust(game.image || 'assets/crown-will-art.jpg');
  const artBtn = document.createElement('button');
  artBtn.type = 'button';
  artBtn.className = 'artwork-trigger';
  artBtn.dataset.img = artSrc;
  artBtn.dataset.title = game.title || 'Game Artwork';
  artBtn.setAttribute('aria-label', `Expand ${game.title || 'Game'} artwork`);

  const img = document.createElement('img');
  img.src = artSrc;
  img.alt = `${game.title || 'Game'} key artwork`;

  const zoomHint = document.createElement('span');
  zoomHint.className = 'zoom-hint';
  zoomHint.textContent = 'View Art ⤢';
  artBtn.append(img, zoomHint);

  const info = document.createElement('div');
  info.className = 'spotlight-info';

  const meta = document.createElement('div');
  meta.className = 'spotlight-meta';
  const numBadge = document.createElement('span');
  numBadge.className = 'num-badge';
  numBadge.textContent = String(idx + 1).padStart(2, '0');
  const statusBadge = document.createElement('span');
  statusBadge.className = 'status-badge';
  statusBadge.textContent = game.status || 'IN DEVELOPMENT';
  meta.append(numBadge, statusBadge);

  const titleEl = document.createElement('h3');
  titleEl.textContent = game.title || 'Untitled World';

  const descEl = document.createElement('p');
  descEl.textContent = game.description || '';

  const tagStrip = document.createElement('div');
  tagStrip.className = 'tag-strip';
  (Array.isArray(game.tags) ? game.tags : []).forEach((t) => {
    const clean = String(t).trim();
    if (!clean) return;
    const span = document.createElement('span');
    span.textContent = clean;
    tagStrip.appendChild(span);
  });

  const actions = document.createElement('div');
  actions.className = 'spotlight-actions';
  if (game.actionType === 'link' && game.ctaUrl) {
    const linkBtn = document.createElement('a');
    linkBtn.href = game.ctaUrl;
    linkBtn.target = '_blank';
    linkBtn.rel = 'noopener noreferrer';
    linkBtn.className = `arcade-btn arcade-btn-${theme}`;
    linkBtn.textContent = game.ctaText || 'Play Now ↗';
    actions.appendChild(linkBtn);
  } else if (game.actionType !== 'none') {
    const pill = document.createElement('span');
    pill.className = 'coming-soon-pill';
    pill.textContent =
      game.ctaText && !/notify/i.test(game.ctaText) ? game.ctaText : 'Coming Soon';
    actions.appendChild(pill);
  }

  info.append(meta, titleEl, descEl, tagStrip);
  if (actions.children.length) info.appendChild(actions);
  article.append(artBtn, info);
  return article;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroSection = document.getElementById('home');

function bindGameCardTilt() {
  if (reduceMotion) return;
  document.querySelectorAll('#games .spotlight-card').forEach((card) => {
    if (card.dataset.tiltBound === '1') return;
    card.dataset.tiltBound = '1';
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const relX = ((e.clientX - r.left) / r.width) * 100;
      const relY = ((e.clientY - r.top) / r.height) * 100;
      const px = relX / 100 - 0.5;
      const py = relY / 100 - 0.5;
      card.style.setProperty('--mx', `${relX.toFixed(1)}%`);
      card.style.setProperty('--my', `${relY.toFixed(1)}%`);
      card.style.transform = `perspective(950px) rotateY(${(px * 5).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function fitHeroHeadlines() {
  const h1 = document.getElementById('heroHeadline');
  const l1 = document.getElementById('heroLine1');
  const l2 = document.getElementById('heroLine2');
  if (!h1 || !l1 || !l2) return;

  h1.style.fontSize = '';
  const avail = h1.parentElement?.clientWidth || window.innerWidth - 32;
  const needed = Math.max(l1.scrollWidth, l2.scrollWidth);
  if (avail > 0 && needed > avail) {
    const basePx = parseFloat(getComputedStyle(h1).fontSize);
    const fittedPx = Math.max(16, Math.floor((basePx * (avail - 2)) / needed));
    h1.style.fontSize = `${fittedPx}px`;
  }
}

window.addEventListener('resize', fitHeroHeadlines, { passive: true });
document.fonts?.ready.then(() => requestAnimationFrame(fitHeroHeadlines));

function renderSiteContent(data) {
  if (!data || typeof data !== 'object') return;

  if (data.brand?.siteTitle) document.title = data.brand.siteTitle;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  // Hero
  if (data.hero) {
    setText('heroTag', data.hero.tag);
    setText('heroLine1', data.hero.headlineStart);
    setText('heroLine2', data.hero.headlineHighlight);
    setText('heroLead', data.hero.lead);
    setText('heroPrimaryCta', data.hero.primaryCtaText);
    setText('heroSecondaryCta', data.hero.secondaryCtaText);
    if (heroSection) {
      if (data.hero.backgroundImage) {
        heroSection.style.backgroundImage = `url('${withCacheBust(data.hero.backgroundImage)}')`;
      }
      const rawTint = Number(data.hero.tintOpacity);
      const tintFrac = Number.isFinite(rawTint) ? Math.min(100, Math.max(0, rawTint)) / 100 : 0.85;
      heroSection.style.setProperty('--hero-tint', String(tintFrac));
      heroSection.classList.toggle('hero-tint-uniform', data.hero.tintMode === 'uniform');
    }
    requestAnimationFrame(fitHeroHeadlines);
  }

  // Ticker (two identical groups for seamless 50% infinite loop at any viewport width)
  const tickerTrack = document.getElementById('tickerTrack');
  if (tickerTrack && Array.isArray(data.ticker) && data.ticker.length) {
    const cleanItems = data.ticker.map((t) => String(t).trim()).filter(Boolean);
    if (cleanItems.length) {
      tickerTrack.innerHTML = '';
      const group = document.createElement('div');
      group.className = 'ticker-group';
      const repeats = Math.max(2, Math.ceil(10 / cleanItems.length));
      for (let r = 0; r < repeats; r++) {
        cleanItems.forEach((text) => {
          const s = document.createElement('span');
          s.textContent = text;
          const star = document.createElement('span');
          star.className = 'ticker-star';
          star.textContent = '★';
          group.append(s, star);
        });
      }
      tickerTrack.append(group, group.cloneNode(true));
    }
  }

  // Games section
  if (data.gamesSection) {
    setText('gamesKicker', data.gamesSection.kicker);
    setText('gamesHeading', data.gamesSection.heading);
  }

  const gamesList = document.getElementById('gamesList');
  if (gamesList && Array.isArray(data.games)) {
    gamesList.innerHTML = '';
    data.games.forEach((game, idx) => {
      gamesList.appendChild(buildGameCard(game, idx));
    });
    const countEl = document.getElementById('gamesCount');
    if (countEl) {
      countEl.textContent = data.games.length
        ? `01 — ${String(data.games.length).padStart(2, '0')}`
        : '00 — 00';
    }
    bindGameCardTilt();
  }

  // Contact & Socials
  if (data.contact) {
    setText('contactKicker', data.contact.kicker);
    const emailEl = document.getElementById('studioEmail');
    if (emailEl && data.contact.email) {
      emailEl.textContent = data.contact.email;
      emailEl.href = `mailto:${data.contact.email}`;
    }

    const socialBar = document.getElementById('socialBar');
    if (socialBar && Array.isArray(data.contact.socials)) {
      socialBar.innerHTML = '';
      data.contact.socials.forEach((soc) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = soc.url || '#';
        if (soc.url && soc.url !== '#') {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.className = soc.colorClass || 'soc-gold';
        a.appendChild(createSvgIcon(soc.platform));
        a.appendChild(document.createTextNode(` ${soc.label || soc.platform}`));
        li.appendChild(a);
        socialBar.appendChild(li);
      });
    }
  }

  // Footer
  if (data.brand) {
    setText('footerStudio', data.brand.studioFooter);
    const priv = document.getElementById('footerPrivacy');
    if (priv && data.brand.privacyUrl) priv.href = data.brand.privacyUrl;
    const terms = document.getElementById('footerTerms');
    if (terms && data.brand.termsUrl) terms.href = data.brand.termsUrl;
  }
}

if (typeof window.loadCmsContent === 'function') {
  renderSiteContent(window.loadCmsContent());
  if (typeof window.loadCmsContentAsync === 'function') {
    window.loadCmsContentAsync().then(renderSiteContent).catch(() => {});
  }
} else {
  bindGameCardTilt();
}

window.addEventListener('storage', (e) => {
  if (e.key === window.ELEPHANTTALE_STORAGE_KEY && typeof window.loadCmsContent === 'function') {
    renderSiteContent(window.loadCmsContent());
  }
});

window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'ELEPHANTTALE_CMS_UPDATE' && e.data.payload) {
    renderSiteContent(e.data.payload);
  }
});

// ======================================================
// Artwork Lightbox Modal (Delegated)
// ======================================================
const artModal = document.getElementById('artModal');
const artImg = document.getElementById('artImg');
const artTitle = document.getElementById('artTitle');
const artClose = document.getElementById('artClose');

document.addEventListener('click', (e) => {
  const artBtn = e.target.closest('.artwork-trigger');
  if (artBtn) {
    if (artImg) {
      artImg.src = artBtn.dataset.img || '';
      artImg.alt = artBtn.dataset.title || '';
    }
    if (artTitle) artTitle.textContent = artBtn.dataset.title || '';
    if (artModal) artModal.hidden = false;
  }
});

function closeArtModal() {
  if (artModal) artModal.hidden = true;
}

artClose?.addEventListener('click', closeArtModal);
artModal?.addEventListener('click', (e) => {
  if (e.target === artModal) closeArtModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeArtModal();
  }
});

// Copy Studio Email
const copyBtn = document.getElementById('copyBtn');
const studioEmail = document.getElementById('studioEmail');
const copyNote = document.getElementById('copyNote');

copyBtn?.addEventListener('click', async () => {
  const email = studioEmail?.textContent?.trim() || 'elephanttalegames@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    copyNote.textContent = 'Copied!';
  } catch {
    copyNote.textContent = email;
  }
  setTimeout(() => {
    if (copyNote) copyNote.textContent = '';
  }, 2200);
});

// Hero Mouse Sparkle Effect
const sparkleLayer = document.getElementById('sparkleLayer');

function spawnHeroSparkle(x, y, drift = 26) {
  if (!sparkleLayer || reduceMotion) return;
  const star = document.createElement('span');
  const roll = Math.random();
  star.className = roll < 0.35 ? 'spark-star is-cyan' : roll < 0.7 ? 'spark-star is-white' : 'spark-star';
  const size = 9 + Math.random() * 11;
  star.style.width = `${size}px`;
  star.style.height = `${size}px`;
  star.style.left = `${x}px`;
  star.style.top = `${y}px`;
  star.style.setProperty('--dx', `${((Math.random() - 0.5) * drift).toFixed(1)}px`);
  star.style.setProperty('--dy', `${(-12 - Math.random() * drift).toFixed(1)}px`);
  sparkleLayer.appendChild(star);
  star.addEventListener('animationend', () => star.remove(), { once: true });
}

let lastSparkAt = 0;
heroSection?.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || reduceMotion) return;
  const now = performance.now();
  if (now - lastSparkAt < 65) return;
  lastSparkAt = now;
  const rect = heroSection.getBoundingClientRect();
  spawnHeroSparkle(e.clientX - rect.left, e.clientY - rect.top, 20);
});

heroSection?.addEventListener('click', (e) => {
  if (e.target.closest('a, button') || reduceMotion) return;
  const rect = heroSection.getBoundingClientRect();
  const baseX = e.clientX - rect.left;
  const baseY = e.clientY - rect.top;
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      spawnHeroSparkle(
        baseX + (Math.random() - 0.5) * 44,
        baseY + (Math.random() - 0.5) * 32,
        40
      );
    }, i * 25);
  }
});
