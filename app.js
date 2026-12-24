(function () {
  // ---- Helpers ----
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightAsterisks(str) {
    return escapeHtml(str).replace(/\*/g, '<span class="accent-asterisk">*</span>');
  }

  function getNoticeConfig() {
    return RECAP_CONFIG.notice || {};
  }

  function getSecretCards() {
    if (typeof SECRET_CARDS === 'undefined' || !Array.isArray(SECRET_CARDS)) return [];
    return SECRET_CARDS;
  }

  function getSecretEggConfig() {
    return RECAP_CONFIG.secretEasterEgg || {};
  }

  function getSlideCaption(slide) {
    if (!slide) return '';
    if (slide.type === 'intro') return 'Portada';
    if (slide.type === 'stats') return 'Resumen';
    if (slide.type === 'collage') return 'Galería';
    if (slide.type === 'video-collage') return 'Videos';
    if (slide.type === 'timeline') return 'Línea de tiempo';
    if (slide.type === 'awards-intro') return 'Premios';
    if (slide.type === 'awards') return 'Premios';
    if (slide.type === 'contrast') return 'Evolución';
    if (slide.type === 'message') return 'Nota';
    if (slide.type === 'outro') return 'Cierre';
    return slide.date || slide.kicker || slide.title || '';
  }

  // Estado global
  let currentSlide = 0;
  let isLocked = false;
  let isNoticeOpen = false;
  let noticeInitialized = false;
  let userPausedTimer = false;
  let elapsed = 0;
  let lastFrameTime = null;
  let secretTapCount = 0;
  let secretTapTimer = null;

  // Estado del timeline interactivo
  let timelineActiveIdx = 0;
  let timelineManualPaused = false;

  // Estado del Easter egg (3 cartas selladas + visor tipo Stories)
  let activeSecretCard = null;
  let activeSecretView = 'cards'; // 'cards' | 'lock' | 'viewer'
  let activeSecretSlideIdx = 0;
  let secretMediaSlides = [];
  let secretDedications = [];
  let secretElapsed = 0;
  let secretCurrentDuration = 5000;
  let secretCurrentVideo = null;
  let secretMediaFailed = false;
  let secretIsHolding = false;
  let secretHoldTimer = null;
  let secretHoldTriggered = false;
  let secretSwipeStartX = 0;
  let secretSwipeStartY = 0;
  let secretSwipeIgnored = false;
  let secretPointerDownX = 0;
  let secretPointerDownY = 0;
  let secretPointerMoved = false;
  let lastFocusedBeforeDrawer = null;
  let lastFocusedBeforeSecret = null;
  const preloadedUrls = new Set();

  // ---- Referencias DOM ----
  const appShell = document.querySelector('.app-shell');
  const slidesWrapper = $('slidesWrapper');
  const progressBar = $('progressBar');
  const hudYear = $('hudYear');
  const hudEdition = $('hudEdition');
  const slideCounter = $('slideCounter');
  const pauseTimerBtn = $('pauseTimerBtn');
  const timerPauseIcon = $('timerPauseIcon');
  const timerPlayIcon = $('timerPlayIcon');

  // Dock inferior
  const dockNav = $('dockNav');
  const prevSlideBtn = $('prevSlideBtn');
  const nextSlideBtn = $('nextSlideBtn');
  const nextSlideLabel = $('nextSlideLabel');
  const dockCaption = $('dockCaption');

  // Drawer historia / foto o video ampliado de collage
  const storyDrawer = $('storyDrawer');
  const drawerBackdrop = $('drawerBackdrop');
  const drawerClose = $('drawerClose');
  const drawerPhotoWrap = $('drawerPhotoWrap');
  const drawerPhoto = $('drawerPhoto');
  let drawerVideo = $('drawerVideo') || (drawerPhotoWrap ? drawerPhotoWrap.querySelector('video') : null);
  const drawerDate = $('drawerDate');
  const drawerTitle = $('drawerTitle');
  const drawerStory = $('drawerStory');
  const drawerDedication = $('drawerDedication');

  if (!drawerVideo && drawerPhotoWrap) {
    drawerVideo = document.createElement('video');
    drawerVideo.id = 'drawerVideo';
    drawerVideo.controls = true;
    drawerVideo.playsInline = true;
    drawerVideo.setAttribute('playsinline', '');
    drawerVideo.setAttribute('webkit-playsinline', '');
    drawerVideo.preload = 'metadata';
    drawerVideo.hidden = true;
    drawerPhotoWrap.appendChild(drawerVideo);
  }

  // Modal secreto (3 cartas -> clave -> slides + dedicatoria)
  const secretModal = $('secretModal');
  const secretBackdrop = $('secretBackdrop');
  const secretCardEl = $('secretCard');
  const secretBackBtn = $('secretBackBtn');
  const secretKicker = $('secretKicker');
  const secretClose = $('secretClose');
  const secretCardsView = $('secretCardsView');
  const secretHeaderTitle = $('secretHeaderTitle');
  const secretHeaderSub = $('secretHeaderSub');
  const secretCardsGrid = $('secretCardsGrid');
  const secretLockView = $('secretLockView');
  const secretLockAvatar = $('secretLockAvatar');
  const secretLockImg = $('secretLockImg');
  const secretLockBadge = $('secretLockBadge');
  const secretLockName = $('secretLockName');
  const secretLockRole = $('secretLockRole');
  const secretLockForm = $('secretLockForm');
  const secretLockInput = $('secretLockInput');
  const secretLockToggleVis = $('secretLockToggleVis');
  const secretEyeOpen = $('secretEyeOpen');
  const secretEyeClosed = $('secretEyeClosed');
  const secretLockError = $('secretLockError');
  const secretLockHint = $('secretLockHint');
  const secretViewerView = $('secretViewerView');
  const secretProgress = $('secretProgress');
  const secretViewerName = $('secretViewerName');
  const secretViewerCounter = $('secretViewerCounter');
  const secretSlideStage = $('secretSlideStage');
  const secretMessageBtn = $('secretMessageBtn');
  const secretMessagePanel = $('secretMessagePanel');
  const secretMessageContent = $('secretMessageContent');
  const secretMessageClose = $('secretMessageClose');

  // Pantalla de clave principal (opcional)
  const lockScreen = $('lockScreen');
  const lockCard = $('lockCard');
  const lockKicker = $('lockKicker');
  const lockTitle = $('lockTitle');
  const lockSubtitle = $('lockSubtitle');
  const lockForm = $('lockForm');
  const lockInput = $('lockInput');
  const lockToggleVis = $('lockToggleVis');
  const lockEyeOpen = $('lockEyeOpen');
  const lockEyeClosed = $('lockEyeClosed');
  const lockError = $('lockError');
  const lockHint = $('lockHint');
  const lockSubmit = $('lockSubmit');

  // Aviso inicial antes de comenzar
  const noticeScreen = $('noticeScreen');
  const noticeCard = $('noticeCard');
  const noticeKicker = $('noticeKicker');
  const noticeTitle = $('noticeTitle');
  const noticeText = $('noticeText');
  const noticeBtn = $('noticeBtn');

  const noticeStorageKey = `recap_notice_seen_${RECAP_CONFIG.year || '2026'}`;

  hudYear.textContent = RECAP_CONFIG.year || '2026';
  if (hudEdition) hudEdition.textContent = RECAP_CONFIG.editionLabel || 'Archivo privado';

  if (drawerPhoto && drawerPhotoWrap) {
    drawerPhoto.addEventListener('error', () => {
      if (!drawerPhoto.hidden && drawerPhoto.getAttribute('src')) {
        drawerPhoto.hidden = true;
        if (!drawerVideo || drawerVideo.hidden) drawerPhotoWrap.hidden = true;
      }
    });
    drawerPhoto.addEventListener('load', () => {
      if (!drawerPhoto.hidden && drawerPhoto.getAttribute('src')) {
        drawerPhotoWrap.hidden = false;
      }
    });
  }

  if (drawerVideo && drawerPhotoWrap) {
    drawerVideo.addEventListener('error', () => {
      if (!drawerVideo.hidden && drawerVideo.getAttribute('src')) {
        drawerVideo.hidden = true;
        if (!drawerPhoto || drawerPhoto.hidden) drawerPhotoWrap.hidden = true;
      }
    });
    drawerVideo.addEventListener('loadeddata', () => {
      if (!drawerVideo.hidden && drawerVideo.getAttribute('src')) {
        drawerPhotoWrap.hidden = false;
      }
    });
  }

  // Placeholder dinámico para el avatar de la vista de clave del easter egg
  let secretLockPlaceholder = null;
  if (secretLockAvatar && secretLockImg) {
    secretLockPlaceholder = document.createElement('div');
    secretLockPlaceholder.className = 'char-card-placeholder';
    secretLockPlaceholder.hidden = true;
    secretLockAvatar.appendChild(secretLockPlaceholder);

    secretLockImg.addEventListener('error', () => {
      secretLockImg.hidden = true;
      secretLockPlaceholder.hidden = false;
      const missingPath = secretLockImg.dataset.attemptedSrc || '';
      secretLockPlaceholder.innerHTML = `
        <span class="secret-ph-glyph" aria-hidden="true">🔒</span>
        <span>${escapeHtml(missingPath || 'Archivo sellado')}</span>
      `;
    });
    secretLockImg.addEventListener('load', () => {
      secretLockImg.hidden = false;
      secretLockPlaceholder.hidden = true;
    });
  }

  // ============================================================
  // ACCESIBILIDAD (FOCUS TRAP), VIDEO PRINCIPAL Y PRECARGA
  // ============================================================
  function trapFocus(container, e) {
    if (!container || e.key !== 'Tab') return;
    const focusables = Array.from(
      container.querySelectorAll(
        'button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null && !el.closest('[hidden]'));

    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  function pauseMainSlideVideo(el = slidesWrapper.querySelector('.slide.is-active')) {
    if (!el) return;
    el.querySelectorAll('video').forEach((video) => {
      video.pause();
      video.muted = true;
    });
    const sb = el.querySelector('.video-sound-btn');
    if (sb) sb.textContent = '🔇 Audio';
  }

  function resumeActiveMainVideo() {
    if (
      isLocked ||
      isNoticeOpen ||
      storyDrawer.classList.contains('is-open') ||
      secretModal.classList.contains('is-open') ||
      document.hidden
    ) {
      return;
    }
    const slide = SLIDES[currentSlide];
    if (!slide || slide.type !== 'media') return;
    const activeEl = slidesWrapper.querySelector(`.slide[data-index="${currentSlide}"]`);
    const vid = activeEl ? activeEl.querySelector('[data-media-frame] video') : null;
    if (vid) vid.play().catch(() => {});
  }

  function applyCollageDensityClasses(grid, count) {
    if (!grid) return;
    grid.dataset.count = String(count);
    grid.classList.toggle('is-dense', count >= 5);
    grid.classList.toggle('is-ultra', count >= 7);
  }

  function preloadImageUrl(url) {
    const clean = String(url || '').trim();
    if (!clean || preloadedUrls.has(clean)) return;
    preloadedUrls.add(clean);
    const img = new Image();
    img.src = clean;
  }

  function preloadSlideAssets(index) {
    const slide = SLIDES[index];
    if (!slide) return;
    if (slide.type === 'media') {
      if (slide.mediaType === 'video' && slide.poster) preloadImageUrl(slide.poster);
      else if (slide.src) preloadImageUrl(slide.src);
    } else if (slide.type === 'collage' && Array.isArray(slide.photos)) {
      slide.photos.forEach((p) => preloadImageUrl(p.src));
    } else if (slide.type === 'video-collage') {
      const videos = Array.isArray(slide.videos)
        ? slide.videos
        : (Array.isArray(slide.items) ? slide.items : []);
      videos.forEach((v) => {
        if (v && v.poster) preloadImageUrl(v.poster);
      });
    } else if (slide.type === 'timeline' && Array.isArray(slide.items)) {
      slide.items.forEach((it) => {
        if (it.image) preloadImageUrl(it.image);
      });
    }
  }

  function createMediaPlaceholder(title, path, isVideo) {
    const div = document.createElement('div');
    div.className = 'media-placeholder';
    div.innerHTML = `
      <strong>${escapeHtml(title || 'Tu recuerdo aquí')}</strong>
      <span>Coloca tu ${isVideo ? 'video' : 'foto'} en:</span>
      <span>${escapeHtml(path)}</span>
    `;
    return div;
  }

  // ============================================================
  // DRAWER DE HISTORIA (+ FOTO / VIDEO AMPLIADO PARA COLLAGE)
  // ============================================================
  function resetDrawerVideo() {
    if (!drawerVideo) return;
    drawerVideo.hidden = true;
    drawerVideo.pause();
    drawerVideo.muted = true;
    drawerVideo.removeAttribute('src');
    drawerVideo.removeAttribute('poster');
    drawerVideo.load();
  }

  function openStoryDrawer(item, { showPhoto = false, showVideo = false } = {}) {
    lastFocusedBeforeDrawer = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (drawerPhotoWrap) {
      if (showVideo && item.src && drawerVideo) {
        pauseMainSlideVideo();

        if (drawerPhoto) {
          drawerPhoto.hidden = true;
          drawerPhoto.removeAttribute('src');
          drawerPhoto.alt = '';
        }

        drawerVideo.muted = false;
        drawerVideo.defaultMuted = false;
        drawerVideo.removeAttribute('muted');
        drawerVideo.controls = true;
        drawerVideo.playsInline = true;
        drawerVideo.setAttribute('playsinline', '');
        drawerVideo.setAttribute('webkit-playsinline', '');
        drawerVideo.preload = 'metadata';
        drawerVideo.style.objectPosition = item.position || 'center';
        if (item.poster) drawerVideo.poster = item.poster;
        else drawerVideo.removeAttribute('poster');
        drawerVideo.src = item.src;
        drawerVideo.hidden = false;
        drawerPhotoWrap.hidden = false;
        drawerVideo.play().catch(() => {});
      } else if (showPhoto && item.src && drawerPhoto) {
        resetDrawerVideo();
        drawerPhoto.src = item.src;
        drawerPhoto.alt = item.title || item.label || 'Foto del recuerdo';
        drawerPhoto.style.objectPosition = item.position || 'center';
        drawerPhoto.hidden = false;
        drawerPhotoWrap.hidden = false;
      } else {
        resetDrawerVideo();
        if (drawerPhoto) {
          drawerPhoto.hidden = true;
          drawerPhoto.removeAttribute('src');
          drawerPhoto.alt = '';
        }
        drawerPhotoWrap.hidden = true;
      }
    }

    drawerDate.textContent = item.date || '';
    drawerTitle.textContent = item.title || item.label || '';

    const rawStory = String(item.story || '');
    const paragraphs = rawStory
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length) {
      drawerStory.innerHTML = paragraphs
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
        .join('');
    } else if (showPhoto || showVideo) {
      drawerStory.innerHTML = '';
    } else {
      drawerStory.innerHTML = '<p>Agrega tu historia en <code>data.js</code>.</p>';
    }

    drawerDedication.textContent = item.dedication || '';
    drawerDedication.hidden = !String(item.dedication || '').trim();

    storyDrawer.classList.add('is-open');
    storyDrawer.setAttribute('aria-hidden', 'false');
    if (drawerClose) setTimeout(() => drawerClose.focus(), 40);
  }

  function closeStoryDrawer({ restoreFocus = true } = {}) {
    const wasOpen = storyDrawer.classList.contains('is-open');
    storyDrawer.classList.remove('is-open');
    storyDrawer.setAttribute('aria-hidden', 'true');
    resetDrawerVideo();
    if (drawerPhoto) {
      drawerPhoto.hidden = true;
      drawerPhoto.removeAttribute('src');
      drawerPhoto.alt = '';
    }
    if (drawerPhotoWrap) drawerPhotoWrap.hidden = true;
    if (wasOpen && restoreFocus && lastFocusedBeforeDrawer && lastFocusedBeforeDrawer.isConnected) {
      lastFocusedBeforeDrawer.focus();
    }
    lastFocusedBeforeDrawer = null;
  }

  drawerBackdrop.addEventListener('click', () => closeStoryDrawer());
  drawerClose.addEventListener('click', () => closeStoryDrawer());

  // ============================================================
  // EASTER EGG SECRETO (3 CARTAS CENSURADAS -> CLAVE -> SLIDES)
  // ============================================================
  function splitSecretCardContent(card) {
    const all = Array.isArray(card?.slides) ? card.slides : [];
    return {
      mediaSlides: all.filter((s) => s && s.type !== 'dedication'),
      dedications: all.filter((s) => s && s.type === 'dedication')
    };
  }

  function getSecretCardAccent(card) {
    return card?.accent || '#d4a373';
  }

  function setSecretCardTheme(accent) {
    if (secretCardEl) {
      secretCardEl.style.setProperty('--card-accent', accent || '#d4a373');
    }
  }

  function getSecretCardDisplayName(card, unlocked) {
    if (unlocked && String(card.realName || '').trim()) {
      return String(card.realName).trim();
    }
    return String(card.maskedName || card.name || '###').trim();
  }

  function getSecretCardDisplayRole(card, unlocked) {
    if (unlocked) {
      return String(card.roleUnlocked || card.role || '').trim();
    }
    return String(card.roleLocked || 'Archivo sellado').trim();
  }

  function getSecretCardImageState(card, unlocked) {
    const lockedCover = String(card.lockedCover || '').trim();
    const realCover = String(card.cover || '').trim();

    if (unlocked) {
      return {
        src: realCover || lockedCover,
        blur: false,
        expectedPath: realCover || lockedCover
      };
    }

    if (lockedCover) {
      return {
        src: lockedCover,
        blur: false,
        expectedPath: lockedCover
      };
    }

    if (realCover && card.blurIfNoLockedCover !== false) {
      return {
        src: realCover,
        blur: true,
        expectedPath: realCover
      };
    }

    return { src: '', blur: false, expectedPath: '' };
  }

  function clearSecretHold() {
    if (secretHoldTimer !== null) {
      clearTimeout(secretHoldTimer);
      secretHoldTimer = null;
    }
    if (secretIsHolding) {
      secretIsHolding = false;
      if (secretSlideStage) secretSlideStage.classList.remove('is-holding');
      if (
        secretCurrentVideo &&
        activeSecretView === 'viewer' &&
        secretMessagePanel?.hidden &&
        !document.hidden &&
        !secretCurrentVideo.ended
      ) {
        secretCurrentVideo.play().catch(() => {});
      }
    }
  }

  function stopSecretStageVideo() {
    clearSecretHold();
    secretCurrentVideo = null;
    if (!secretSlideStage) return;
    const vid = secretSlideStage.querySelector('video');
    if (vid) {
      vid.pause();
      vid.muted = true;
    }
  }

  function hideSecretMessagePanel({ resume = true } = {}) {
    if (!secretMessagePanel) return;
    secretMessagePanel.hidden = true;
    if (secretCardEl) secretCardEl.classList.remove('is-msg-open');
    if (
      resume &&
      secretCurrentVideo &&
      activeSecretView === 'viewer' &&
      !secretIsHolding &&
      !document.hidden &&
      !secretCurrentVideo.ended
    ) {
      secretCurrentVideo.play().catch(() => {});
    }
  }

  function openSecretMessagePanel() {
    if (!secretMessagePanel || !secretMessageContent || !secretDedications.length) return;
    if (secretCurrentVideo) secretCurrentVideo.pause();
    clearSecretHold();

    secretMessageContent.innerHTML = secretDedications
      .map((ded) => {
        const raw = String(ded.text || '');
        const paragraphs = raw
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        const bodyHtml = paragraphs.length
          ? paragraphs.map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('')
          : '<p>Escribe tu dedicatoria en <code>data.js</code>.</p>';
        return `
          <div class="secret-dedication-card">
            ${ded.kicker ? `<span class="secret-dedication-kicker">${escapeHtml(ded.kicker)}</span>` : ''}
            ${ded.title ? `<h3 class="secret-slide-title">${escapeHtml(ded.title)}</h3>` : ''}
            <div class="secret-dedication-body">${bodyHtml}</div>
            ${ded.signature ? `<div class="secret-dedication-sign">${escapeHtml(ded.signature)}</div>` : ''}
          </div>
        `;
      })
      .join('');

    if (secretCardEl) {
      secretCardEl.scrollTop = 0;
      secretCardEl.classList.add('is-msg-open');
    }
    secretMessageContent.scrollTop = 0;
    secretMessagePanel.hidden = false;

    if (secretMessageClose) {
      secretMessageClose.textContent = secretMediaSlides.length ? 'Volver a los recuerdos' : 'Volver a las cartas';
      setTimeout(() => secretMessageClose.focus(), 30);
    }
  }

  function renderSecretCardsGrid() {
    if (!secretCardsGrid) return;
    const cards = getSecretCards();
    const eggCfg = getSecretEggConfig();

    if (secretHeaderTitle) secretHeaderTitle.textContent = eggCfg.title || 'Cartas reservadas.';
    if (secretHeaderSub) {
      secretHeaderSub.textContent =
        eggCfg.subtitle || 'Elige una carta cifrada e ingresa su clave para revelar sus recuerdos.';
    }

    secretCardsGrid.innerHTML = '';

    cards.forEach((card, idx) => {
      const displayName = getSecretCardDisplayName(card, false);
      const displayRole = getSecretCardDisplayRole(card, false);
      const imgState = getSecretCardImageState(card, false);
      const badge = card.badge || String(idx + 1).padStart(2, '0');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-card';
      btn.style.setProperty('--tile-accent', getSecretCardAccent(card));
      btn.setAttribute('aria-label', `Abrir carta cifrada ${badge}`);

      const addPlaceholder = () => {
        const ph = document.createElement('div');
        ph.className = 'char-card-placeholder';
        ph.innerHTML = `
          <span class="secret-ph-glyph" aria-hidden="true">🔒</span>
          ${imgState.expectedPath ? `<span>${escapeHtml(imgState.expectedPath)}</span>` : ''}
        `;
        btn.prepend(ph);
      };

      if (imgState.src) {
        const img = document.createElement('img');
        img.src = imgState.src;
        img.alt = `Archivo sellado ${badge}`;
        img.decoding = 'async';
        img.style.objectPosition = card.position || 'top';
        if (imgState.blur) img.classList.add('is-blurred-secret');
        img.addEventListener('error', () => {
          img.remove();
          addPlaceholder();
        });
        btn.appendChild(img);
      } else {
        addPlaceholder();
      }

      const top = document.createElement('div');
      top.className = 'char-card-top';
      top.innerHTML = `
        <span class="char-card-num">${escapeHtml(badge)}</span>
        <span class="char-card-state" aria-hidden="true">🔒</span>
      `;
      btn.appendChild(top);

      const info = document.createElement('div');
      info.className = 'char-card-info';
      info.innerHTML = `
        <strong class="char-card-name">${escapeHtml(displayName)}</strong>
        <span class="char-card-role">${escapeHtml(displayRole)}</span>
      `;
      btn.appendChild(info);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeSecretCard = card;
        showSecretLock(card);
      });

      secretCardsGrid.appendChild(btn);
    });
  }

  function showSecretCardsView() {
    stopSecretStageVideo();
    hideSecretMessagePanel({ resume: false });
    activeSecretCard = null;
    activeSecretView = 'cards';
    secretMediaSlides = [];
    secretDedications = [];
    secretElapsed = 0;
    setSecretCardTheme(SLIDES[currentSlide]?.accent || '#d4a373');

    if (secretBackBtn) secretBackBtn.hidden = true;
    if (secretCardsView) secretCardsView.hidden = false;
    if (secretLockView) secretLockView.hidden = true;
    if (secretViewerView) secretViewerView.hidden = true;
    if (secretCardEl) secretCardEl.scrollTop = 0;

    renderSecretCardsGrid();
  }

  function showSecretLock(card) {
    stopSecretStageVideo();
    hideSecretMessagePanel({ resume: false });
    activeSecretCard = card;
    activeSecretView = 'lock';
    setSecretCardTheme(getSecretCardAccent(card));

    const displayName = getSecretCardDisplayName(card, false);
    const displayRole = getSecretCardDisplayRole(card, false);
    const imgState = getSecretCardImageState(card, false);
    const badge = card.badge || '01';

    if (secretBackBtn) secretBackBtn.hidden = false;
    if (secretCardsView) secretCardsView.hidden = true;
    if (secretLockView) secretLockView.hidden = false;
    if (secretViewerView) secretViewerView.hidden = true;
    if (secretCardEl) secretCardEl.scrollTop = 0;

    if (secretLockBadge) secretLockBadge.textContent = badge;
    if (secretLockName) {
      secretLockName.textContent = displayName;
      secretLockName.classList.add('is-masked');
    }
    if (secretLockRole) secretLockRole.textContent = displayRole;

    if (secretLockImg && secretLockPlaceholder) {
      secretLockImg.classList.toggle('is-blurred-secret', imgState.blur);
      secretLockImg.style.objectPosition = card.position || 'top';
      secretLockImg.alt = `Archivo sellado ${badge}`;
      secretLockImg.dataset.attemptedSrc = imgState.expectedPath || '';

      if (imgState.src) {
        secretLockImg.hidden = false;
        secretLockPlaceholder.hidden = true;
        secretLockImg.src = imgState.src;
      } else {
        secretLockImg.hidden = true;
        secretLockImg.removeAttribute('src');
        secretLockPlaceholder.hidden = false;
        secretLockPlaceholder.innerHTML = `<span class="secret-ph-glyph" aria-hidden="true">🔒</span>`;
      }
    }

    if (secretLockInput) {
      secretLockInput.type = 'password';
      secretLockInput.value = '';
    }
    if (secretEyeOpen && secretEyeClosed) {
      secretEyeOpen.hidden = false;
      secretEyeClosed.hidden = true;
    }
    if (secretLockError) {
      secretLockError.hidden = true;
      secretLockError.textContent = '';
    }
    if (secretLockHint) {
      const hint = String(card.hint || '').trim();
      secretLockHint.textContent = hint;
      secretLockHint.hidden = !hint;
    }

    if (secretLockInput && !window.matchMedia('(pointer: coarse)').matches) {
      setTimeout(() => {
        if (activeSecretView === 'lock') secretLockInput.focus();
      }, 80);
    }
  }

  function updateSecretProgressVisuals() {
    if (!secretProgress) return;
    const fills = secretProgress.querySelectorAll('.secret-progress-fill');
    const pct = secretCurrentDuration > 0 ? Math.min(1, secretElapsed / secretCurrentDuration) : 1;
    fills.forEach((fill, idx) => {
      if (idx < activeSecretSlideIdx) fill.style.transform = 'scaleX(1)';
      else if (idx === activeSecretSlideIdx) fill.style.transform = `scaleX(${pct})`;
      else fill.style.transform = 'scaleX(0)';
    });
  }

  function renderSecretSlide(card, slideIdx) {
    const slides = secretMediaSlides;
    const eggCfg = getSecretEggConfig();
    stopSecretStageVideo();
    secretElapsed = 0;
    secretMediaFailed = false;

    if (!slides.length) {
      if (secretProgress) secretProgress.innerHTML = '';
      if (secretViewerCounter) secretViewerCounter.textContent = '00 / 00';
      if (secretSlideStage) secretSlideStage.innerHTML = '';
      if (secretMessageBtn) secretMessageBtn.hidden = !secretDedications.length;
      if (secretDedications.length) {
        openSecretMessagePanel();
      } else if (secretSlideStage) {
        secretSlideStage.innerHTML = `
          <div class="secret-dedication-card">
            <span class="secret-dedication-kicker">Sin contenido todavía</span>
            <p class="secret-dedication-body">Agrega tus slides dentro de <code>SECRET_CARDS</code> en <code>data.js</code>.</p>
          </div>
        `;
      }
      return;
    }

    activeSecretSlideIdx = Math.max(0, Math.min(slides.length - 1, slideIdx));
    const slide = slides[activeSecretSlideIdx];
    const defaultImgDur = Number(eggCfg.storyDuration) || 5000;
    const defaultVidDur = Number(eggCfg.videoFallbackDuration) || 10000;
    secretCurrentDuration =
      slide.type === 'video'
        ? (Number(slide.duration) || defaultVidDur)
        : (Number(slide.duration) || defaultImgDur);

    if (secretProgress) {
      secretProgress.innerHTML = slides
        .map(
          (_, idx) =>
            `<button type="button" class="secret-progress-seg" data-secret-go="${idx}" aria-label="Ir al recuerdo ${idx + 1}"><span class="secret-progress-fill"></span></button>`
        )
        .join('');
      secretProgress.querySelectorAll('[data-secret-go]').forEach((seg) => {
        seg.addEventListener('click', (e) => {
          e.stopPropagation();
          renderSecretSlide(card, Number(seg.dataset.secretGo));
        });
      });
    }

    if (secretViewerCounter) {
      secretViewerCounter.textContent = `${String(activeSecretSlideIdx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    if (secretMessageBtn) {
      secretMessageBtn.hidden = secretDedications.length === 0;
    }

    updateSecretProgressVisuals();

    if (!secretSlideStage) return;
    secretSlideStage.innerHTML = '';

    secretSlideStage.style.animation = 'none';
    void secretSlideStage.offsetWidth;
    secretSlideStage.style.animation = '';

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'secret-media-wrap';
    if (slide.date) {
      const chip = document.createElement('span');
      chip.className = 'media-chip-date';
      chip.textContent = slide.date;
      mediaWrap.appendChild(chip);
    }

    if (slide.type === 'video') {
      const video = document.createElement('video');
      video.src = slide.src || '';
      if (slide.poster) video.poster = slide.poster;
      video.defaultMuted = true;
      video.muted = true;
      video.setAttribute('muted', '');
      video.loop = false;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.preload = 'metadata';

      const soundBtn = document.createElement('button');
      soundBtn.type = 'button';
      soundBtn.className = 'video-sound-btn';
      soundBtn.textContent = '🔇 Audio';
      soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (video.muted) {
          video.muted = false;
          video.play().catch(() => {});
          soundBtn.textContent = '🔊 Silenciar';
        } else {
          video.muted = true;
          soundBtn.textContent = '🔇 Audio';
        }
      });

      video.addEventListener('loadedmetadata', () => {
        if (secretCurrentVideo === video && Number.isFinite(video.duration) && video.duration > 0) {
          secretCurrentDuration = video.duration * 1000;
        }
      });

      video.addEventListener('ended', () => {
        if (secretCurrentVideo !== video || activeSecretView !== 'viewer') return;
        if (activeSecretSlideIdx < secretMediaSlides.length - 1) {
          renderSecretSlide(card, activeSecretSlideIdx + 1);
        } else {
          secretElapsed = secretCurrentDuration;
          updateSecretProgressVisuals();
        }
      });

      video.addEventListener('error', () => {
        if (secretCurrentVideo === video) secretCurrentVideo = null;
        secretMediaFailed = true;
        secretCurrentDuration = 5000;
        video.remove();
        soundBtn.remove();
        mediaWrap.prepend(createMediaPlaceholder(slide.title, slide.src || '', true));
      });

      secretCurrentVideo = video;
      mediaWrap.prepend(video);
      mediaWrap.appendChild(soundBtn);
      video.play().catch(() => {});
    } else {
      const img = document.createElement('img');
      img.src = slide.src || '';
      img.alt = slide.title || 'Recuerdo secreto';
      img.decoding = 'async';
      img.style.objectPosition = slide.position || 'center';
      img.addEventListener('error', () => {
        secretMediaFailed = true;
        secretCurrentDuration = 5000;
        img.remove();
        mediaWrap.prepend(createMediaPlaceholder(slide.title, slide.src || '', false));
      });
      mediaWrap.prepend(img);
    }

    secretSlideStage.appendChild(mediaWrap);

    if (slide.title || slide.caption) {
      const textWrap = document.createElement('div');
      textWrap.className = 'secret-slide-text';
      textWrap.innerHTML = `
        ${slide.title ? `<h3 class="secret-slide-title">${escapeHtml(slide.title)}</h3>` : ''}
        ${slide.caption ? `<p class="secret-slide-caption">${escapeHtml(slide.caption)}</p>` : ''}
      `;
      secretSlideStage.appendChild(textWrap);
    }
  }

  function showSecretViewer(card, startIdx = 0) {
    activeSecretCard = card;
    activeSecretView = 'viewer';
    const split = splitSecretCardContent(card);
    secretMediaSlides = split.mediaSlides;
    secretDedications = split.dedications;
    hideSecretMessagePanel({ resume: false });
    setSecretCardTheme(getSecretCardAccent(card));

    if (secretBackBtn) secretBackBtn.hidden = false;
    if (secretCardsView) secretCardsView.hidden = true;
    if (secretLockView) secretLockView.hidden = true;
    if (secretViewerView) secretViewerView.hidden = false;
    if (secretCardEl) secretCardEl.scrollTop = 0;

    if (secretViewerName) {
      secretViewerName.textContent = getSecretCardDisplayName(card, true);
    }

    renderSecretSlide(card, startIdx);
  }

  function openSecretModal() {
    lastFocusedBeforeSecret = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseMainSlideVideo();

    const eggCfg = getSecretEggConfig();
    if (secretKicker) secretKicker.textContent = eggCfg.kicker || 'Archivo oculto · III';

    showSecretCardsView();
    secretModal.classList.add('is-open');
    secretModal.setAttribute('aria-hidden', 'false');
    if (secretClose) setTimeout(() => secretClose.focus(), 40);
  }

  function closeSecretModal() {
    const wasOpen = secretModal.classList.contains('is-open');
    stopSecretStageVideo();
    hideSecretMessagePanel({ resume: false });

    activeSecretCard = null;
    activeSecretView = 'cards';
    secretMediaSlides = [];
    secretDedications = [];
    secretElapsed = 0;

    secretModal.classList.remove('is-open');
    secretModal.setAttribute('aria-hidden', 'true');

    if (wasOpen && lastFocusedBeforeSecret && lastFocusedBeforeSecret.isConnected) {
      lastFocusedBeforeSecret.focus();
    }
    lastFocusedBeforeSecret = null;
  }

  if (secretBackBtn) {
    secretBackBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      showSecretCardsView();
    });
  }

  if (secretLockToggleVis && secretLockInput) {
    secretLockToggleVis.addEventListener('click', () => {
      const show = secretLockInput.type === 'password';
      secretLockInput.type = show ? 'text' : 'password';
      if (secretEyeOpen && secretEyeClosed) {
        secretEyeOpen.hidden = show;
        secretEyeClosed.hidden = !show;
      }
      secretLockInput.focus();
    });
  }

  if (secretLockInput && secretLockError) {
    secretLockInput.addEventListener('input', () => {
      secretLockError.hidden = true;
    });
  }

  if (secretLockForm) {
    secretLockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeSecretCard) return;

      const expected = String(activeSecretCard.passcode ?? '').trim();
      const entered = String(secretLockInput?.value || '').trim();
      const caseSensitive = Boolean(getSecretEggConfig().caseSensitive);
      const ok = caseSensitive
        ? entered === expected
        : entered.toLowerCase() === expected.toLowerCase();

      if (!ok) {
        if (secretLockError) {
          secretLockError.textContent = 'Clave incorrecta. Intenta de nuevo.';
          secretLockError.hidden = false;
        }
        if (secretCardEl) {
          secretCardEl.classList.remove('is-shaking');
          void secretCardEl.offsetWidth;
          secretCardEl.classList.add('is-shaking');
        }
        if (secretLockInput) secretLockInput.select();
        return;
      }

      if (secretLockInput) secretLockInput.blur();
      showSecretViewer(activeSecretCard, 0);
    });
  }

  if (secretMessageBtn) {
    secretMessageBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openSecretMessagePanel();
    });
  }

  if (secretMessageClose) {
    secretMessageClose.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!secretMediaSlides.length) {
        showSecretCardsView();
      } else {
        hideSecretMessagePanel({ resume: true });
      }
    });
  }

  if (secretSlideStage) {
    const endHold = () => {
      if (secretHoldTimer !== null) {
        clearTimeout(secretHoldTimer);
        secretHoldTimer = null;
      }
      if (secretIsHolding) {
        secretHoldTriggered = true;
        secretIsHolding = false;
        secretSlideStage.classList.remove('is-holding');
        if (
          secretCurrentVideo &&
          activeSecretView === 'viewer' &&
          secretMessagePanel?.hidden &&
          !document.hidden &&
          !secretCurrentVideo.ended
        ) {
          secretCurrentVideo.play().catch(() => {});
        }
      }
    };

    secretSlideStage.addEventListener('pointerdown', (e) => {
      secretSwipeIgnored = Boolean(e.target.closest('button, a, input'));
      secretPointerDownX = e.clientX;
      secretPointerDownY = e.clientY;
      secretPointerMoved = false;
      secretHoldTriggered = false;
      if (secretSwipeIgnored || activeSecretView !== 'viewer' || !secretMessagePanel?.hidden) return;
      secretHoldTimer = setTimeout(() => {
        secretHoldTimer = null;
        secretIsHolding = true;
        secretHoldTriggered = true;
        secretSlideStage.classList.add('is-holding');
        if (secretCurrentVideo) secretCurrentVideo.pause();
      }, 160);
    });

    secretSlideStage.addEventListener('pointermove', (e) => {
      if (Math.hypot(e.clientX - secretPointerDownX, e.clientY - secretPointerDownY) > 12) {
        secretPointerMoved = true;
        if (secretHoldTimer !== null) {
          clearTimeout(secretHoldTimer);
          secretHoldTimer = null;
        }
      }
    });

    secretSlideStage.addEventListener('pointerup', endHold);
    secretSlideStage.addEventListener('pointercancel', endHold);
    secretSlideStage.addEventListener('pointerleave', endHold);

    secretSlideStage.addEventListener('click', (e) => {
      if (secretSwipeIgnored || secretHoldTriggered || secretPointerMoved) {
        secretHoldTriggered = false;
        return;
      }
      if (e.target.closest('button, a, input')) return;
      if (!activeSecretCard || activeSecretView !== 'viewer' || !secretMessagePanel?.hidden) return;
      const rect = secretSlideStage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      if (x < rect.width / 3) {
        renderSecretSlide(activeSecretCard, activeSecretSlideIdx - 1);
      } else {
        renderSecretSlide(activeSecretCard, activeSecretSlideIdx + 1);
      }
    });

    secretSlideStage.addEventListener('touchstart', (e) => {
      secretSwipeIgnored = Boolean(e.target.closest('button, a, input'));
      secretSwipeStartX = e.changedTouches[0].clientX;
      secretSwipeStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    secretSlideStage.addEventListener('touchend', (e) => {
      if (secretSwipeIgnored || secretHoldTriggered || !activeSecretCard || activeSecretView !== 'viewer') return;
      if (!secretMessagePanel?.hidden) return;
      const dx = e.changedTouches[0].clientX - secretSwipeStartX;
      const dy = e.changedTouches[0].clientY - secretSwipeStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        secretPointerMoved = true;
        if (dx < 0) renderSecretSlide(activeSecretCard, activeSecretSlideIdx + 1);
        else renderSecretSlide(activeSecretCard, activeSecretSlideIdx - 1);
      }
    }, { passive: true });
  }

  secretBackdrop.addEventListener('click', () => closeSecretModal());
  secretClose.addEventListener('click', () => closeSecretModal());

  // ============================================================
  // RENDERIZADO DE SLIDES DESDE data.js
  // ============================================================
  function buildProgressBars() {
    progressBar.innerHTML = SLIDES.map(
      (_, i) =>
        `<button type="button" class="progress-seg" data-go="${i}" aria-label="Ir a pantalla ${i + 1}"><div class="progress-fill"></div></button>`
    ).join('');

    progressBar.querySelectorAll('.progress-seg').forEach((seg) => {
      seg.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(Number(seg.dataset.go));
      });
    });
  }

  function buildSlides() {
    slidesWrapper.innerHTML = '';

    SLIDES.forEach((slide, i) => {
      const el = document.createElement('section');
      el.className = `slide slide-${slide.type}`;
      el.dataset.index = String(i);

      if (slide.type === 'intro') {
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h1 class="intro-year">${escapeHtml(slide.title || RECAP_CONFIG.year)}</h1>
          <div class="hairline" aria-hidden="true"></div>
          <p class="slide-subtitle">${escapeHtml(slide.subtitle || '')}</p>
          <button type="button" class="btn-primary" data-action="start">
            <span>${escapeHtml(slide.buttonLabel || 'Abrir archivo')}</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="intro-hint">${escapeHtml(slide.hint || '')}</p>
        `;
        el.querySelector('[data-action="start"]').addEventListener('click', () => goToSlide(1));
      }

      if (slide.type === 'stats') {
        const cards = (slide.stats || [])
          .map(
            (st, idx) => `
            <div class="stat-card">
              <span class="stat-idx">${String(idx + 1).padStart(2, '0')}</span>
              <div class="stat-num" data-stat-target="${escapeHtml(st.value)}" data-prefix="${escapeHtml(st.prefix || '')}" data-suffix="${escapeHtml(st.suffix || '')}" id="stat-${i}-${idx}">0</div>
              <div class="stat-label">${escapeHtml(st.label)}</div>
            </div>`
          )
          .join('');
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          <p class="slide-subtitle">${escapeHtml(slide.subtitle || '')}</p>
          <div class="stats-grid">${cards}</div>
        `;
      }

      if (slide.type === 'media') {
        const isVideo = slide.mediaType === 'video';
        el.innerHTML = `
          <div class="media-frame" data-media-frame>
            ${slide.date ? `<span class="media-chip-date">${escapeHtml(slide.date)}</span>` : ''}
          </div>
          <div class="media-info">
            ${slide.kicker ? `<span class="kicker media-kicker">${escapeHtml(slide.kicker)}</span>` : ''}
            <h2 class="media-title">${escapeHtml(slide.title || '')}</h2>
            <p class="media-caption">${escapeHtml(slide.caption || '')}</p>
            ${slide.story ? `<div class="media-actions"><button type="button" class="mini-pill-btn" data-action="story">Leer historia <span aria-hidden="true">↗</span></button></div>` : ''}
          </div>
        `;

        const frame = el.querySelector('[data-media-frame]');
        if (isVideo) {
          const video = document.createElement('video');
          video.src = slide.src;
          if (slide.poster) video.poster = slide.poster;
          video.defaultMuted = true;
          video.muted = true;
          video.setAttribute('muted', '');
          video.loop = true;
          video.playsInline = true;
          video.setAttribute('playsinline', '');
          video.setAttribute('webkit-playsinline', '');
          video.preload = 'metadata';

          const soundBtn = document.createElement('button');
          soundBtn.type = 'button';
          soundBtn.className = 'video-sound-btn';
          soundBtn.textContent = '🔇 Audio';
          soundBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (video.muted) {
              video.muted = false;
              video.play().catch(() => {});
              soundBtn.textContent = '🔊 Silenciar';
            } else {
              video.muted = true;
              soundBtn.textContent = '🔇 Audio';
            }
          });

          video.addEventListener('error', () => {
            video.remove();
            soundBtn.remove();
            frame.prepend(createMediaPlaceholder(slide.title, slide.src, true));
          });

          frame.prepend(video);
          frame.appendChild(soundBtn);
        } else {
          const img = document.createElement('img');
          img.src = slide.src;
          img.alt = slide.title || 'Foto del recuerdo';
          img.decoding = 'async';
          img.style.objectPosition = slide.position || 'center';
          img.loading = i <= 2 ? 'eager' : 'lazy';
          img.addEventListener('error', () => {
            img.remove();
            frame.prepend(createMediaPlaceholder(slide.title, slide.src, false));
          });
          frame.prepend(img);
        }

        const storyBtn = el.querySelector('[data-action="story"]');
        if (storyBtn) storyBtn.addEventListener('click', () => openStoryDrawer(slide, { showPhoto: false }));
      }

      if (slide.type === 'collage') {
        const photos = Array.isArray(slide.photos) ? slide.photos : [];
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>` : ''}
          <div class="collage-scroll">
            <div class="collage-grid" data-count="${photos.length}"></div>
          </div>
        `;

        const grid = el.querySelector('.collage-grid');
        applyCollageDensityClasses(grid, photos.length);

        photos.forEach((item, idx) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'collage-tile';
          tile.setAttribute('aria-label', item.label || `Abrir foto ${idx + 1}`);

          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.label || `Foto ${idx + 1}`;
          img.decoding = 'async';
          img.style.objectPosition = item.position || 'center';
          img.loading = i <= 2 ? 'eager' : 'lazy';

          img.addEventListener('error', () => {
            img.remove();
            const labelEl = tile.querySelector('.collage-label');
            if (labelEl) labelEl.remove();
            const ph = document.createElement('div');
            ph.className = 'collage-placeholder';
            ph.innerHTML = `
              <strong>${escapeHtml(item.label || `Foto ${idx + 1}`)}</strong>
              <span>${escapeHtml(item.src || '')}</span>
            `;
            tile.appendChild(ph);
          });

          tile.appendChild(img);

          if (item.label) {
            const label = document.createElement('span');
            label.className = 'collage-label';
            label.textContent = item.label;
            tile.appendChild(label);
          }

          tile.addEventListener('click', (e) => {
            e.stopPropagation();
            openStoryDrawer(
              {
                src: item.src,
                position: item.position || 'center',
                date: item.date || slide.date || slide.kicker || '',
                title: item.label || slide.title || '',
                story: item.story || item.caption || '',
                dedication: item.dedication || ''
              },
              { showPhoto: true }
            );
          });

          grid.appendChild(tile);
        });
      }

      if (slide.type === 'video-collage') {
        const videos = Array.isArray(slide.videos)
          ? slide.videos
          : (Array.isArray(slide.items) ? slide.items : []);
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>` : ''}
          <div class="collage-scroll">
            <div class="collage-grid" data-count="${videos.length}"></div>
          </div>
        `;

        const grid = el.querySelector('.collage-grid');
        applyCollageDensityClasses(grid, videos.length);

        if (!videos.length) {
          const empty = document.createElement('div');
          empty.className = 'collage-placeholder';
          empty.style.gridColumn = '1 / -1';
          empty.style.minHeight = '140px';
          empty.style.borderRadius = '16px';
          empty.style.border = '1px solid var(--border)';
          empty.innerHTML = `
            <strong>Sin videos todavía</strong>
            <span>Agrega clips en data.js dentro de videos: [...]</span>
          `;
          grid.appendChild(empty);
        }

        videos.forEach((item, idx) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'collage-tile collage-video-tile';
          tile.setAttribute('aria-label', item.title || item.label || `Reproducir video ${idx + 1}`);

          let mediaFailed = false;
          const showVideoPlaceholder = () => {
            mediaFailed = true;
            const oldBadge = tile.querySelector('.collage-video-badge');
            if (oldBadge) oldBadge.remove();
            const oldLabel = tile.querySelector('.collage-label');
            if (oldLabel) oldLabel.remove();
            if (tile.querySelector('.collage-placeholder')) return;
            const ph = document.createElement('div');
            ph.className = 'collage-placeholder';
            ph.innerHTML = `
              <strong>${escapeHtml(item.label || item.title || `Video ${idx + 1}`)}</strong>
              <span>${escapeHtml(item.src || '')}</span>
            `;
            tile.appendChild(ph);
          };

          const mountVideoPreview = () => {
            if (!item.src) {
              showVideoPlaceholder();
              return;
            }
            const vid = document.createElement('video');
            vid.src = item.src.includes('#') ? item.src : `${item.src}#t=0.1`;
            vid.muted = true;
            vid.defaultMuted = true;
            vid.setAttribute('muted', '');
            vid.playsInline = true;
            vid.setAttribute('playsinline', '');
            vid.setAttribute('webkit-playsinline', '');
            vid.preload = 'metadata';
            vid.style.objectPosition = item.position || 'center';
            vid.addEventListener('error', () => {
              vid.remove();
              showVideoPlaceholder();
            });
            tile.prepend(vid);
          };

          if (item.poster) {
            const img = document.createElement('img');
            img.src = item.poster;
            img.alt = item.title || item.label || `Video ${idx + 1}`;
            img.decoding = 'async';
            img.style.objectPosition = item.position || 'center';
            img.loading = i <= 2 ? 'eager' : 'lazy';
            img.addEventListener('error', () => {
              img.remove();
              mountVideoPreview();
            });
            tile.prepend(img);
          } else {
            mountVideoPreview();
          }

          if (!mediaFailed) {
            const playBadge = document.createElement('span');
            playBadge.className = 'collage-video-badge';
            playBadge.setAttribute('aria-hidden', 'true');
            playBadge.innerHTML =
              '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>';
            tile.appendChild(playBadge);

            if (item.label) {
              const label = document.createElement('span');
              label.className = 'collage-label';
              label.textContent = item.label;
              tile.appendChild(label);
            }
          }

          tile.addEventListener('click', (e) => {
            e.stopPropagation();
            openStoryDrawer(
              {
                src: item.src || '',
                poster: item.poster || '',
                position: item.position || 'center',
                date: item.date || slide.date || slide.kicker || '',
                title: item.title || item.label || slide.title || '',
                story: item.story || item.caption || '',
                dedication: item.dedication || ''
              },
              { showVideo: true }
            );
          });

          grid.appendChild(tile);
        });
      }

      if (slide.type === 'timeline') {
        const items = Array.isArray(slide.items) ? slide.items : [];
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>` : ''}
          <div class="timeline-rail" data-timeline-rail>
            <div class="timeline-track-inner">
              <span class="timeline-line" aria-hidden="true"></span>
              <span class="timeline-line-fill" data-timeline-fill aria-hidden="true"></span>
              ${items
                .map(
                  (it, idx) => `
                  <button type="button" class="timeline-node" data-tl-idx="${idx}" aria-label="${escapeHtml(it.date || it.month || `Hito ${idx + 1}`)}">
                    <span class="timeline-node-dot" aria-hidden="true"></span>
                    <span class="timeline-node-label">${highlightAsterisks(it.month || String(idx + 1).padStart(2, '0'))}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="timeline-stage-card" data-timeline-card></div>
        `;

        const rail = el.querySelector('[data-timeline-rail]');
        rail.querySelectorAll('[data-tl-idx]').forEach((node) => {
          node.addEventListener('click', (e) => {
            e.stopPropagation();
            timelineManualPaused = true;
            timelineActiveIdx = Number(node.dataset.tlIdx);
            updateTimelineSlideUI(el, slide, timelineActiveIdx, true);
          });
        });

        updateTimelineSlideUI(el, slide, 0, false);
      }

      if (slide.type === 'awards-intro') {
        el.innerHTML = `
          <div class="awards-spotlight" aria-hidden="true"></div>
          <div class="awards-intro-inner">
            <div class="awards-emblem-wrap" aria-hidden="true">
              <span class="awards-ring awards-ring-outer"></span>
              <span class="awards-ring awards-ring-inner"></span>
              <span class="awards-spark"></span>
              <span class="awards-spark"></span>
              <span class="awards-spark"></span>
              <span class="awards-spark"></span>
              <span class="awards-spark"></span>
              <span class="awards-spark"></span>
              <svg class="awards-emblem" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path class="emblem-path" pathLength="1" d="M40 88C24 76 18 56 26 36" />
                <path class="emblem-path" pathLength="1" d="M25 68C19 64 17 58 20 53" />
                <path class="emblem-path" pathLength="1" d="M22 52C17 48 17 42 21 38" />
                <path class="emblem-path" pathLength="1" d="M31 80C26 75 25 69 29 65" />
                <path class="emblem-path" pathLength="1" d="M80 88C96 76 102 56 94 36" />
                <path class="emblem-path" pathLength="1" d="M95 68C101 64 103 58 100 53" />
                <path class="emblem-path" pathLength="1" d="M98 52C103 48 103 42 99 38" />
                <path class="emblem-path" pathLength="1" d="M89 80C94 75 95 69 91 65" />
                <path class="emblem-path" pathLength="1" d="M45 38h30v14c0 10-6.7 18-15 18s-15-8-15-18V38z" />
                <path class="emblem-path" pathLength="1" d="M60 70v13" />
                <path class="emblem-path" pathLength="1" d="M48 85h24" />
                <path class="emblem-star" d="M60 44l2.1 5.4L67.5 51.5l-5.4 2.1L60 59l-2.1-5.4L52.5 51.5l5.4-2.1L60 44z" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <span class="kicker awards-intro-kicker">${escapeHtml(slide.kicker || 'Edición especial · 2026')}</span>
            <h2 class="awards-intro-title">${escapeHtml(slide.title || 'Premios del 2026.')}</h2>
            <div class="awards-intro-line" aria-hidden="true"></div>
            ${slide.subtitle ? `<p class="slide-subtitle awards-intro-sub">${escapeHtml(slide.subtitle)}</p>` : ''}
            <button type="button" class="btn-ghost awards-intro-btn" data-action="open-awards">
              <span>${escapeHtml(slide.buttonLabel || 'Ver premios')}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        `;

        const openBtn = el.querySelector('[data-action="open-awards"]');
        if (openBtn) {
          openBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const nextAwardsIdx = SLIDES.findIndex((s, idx) => idx > i && s.type === 'awards');
            goToSlide(nextAwardsIdx !== -1 ? nextAwardsIdx : i + 1);
          });
        }
      }

      if (slide.type === 'awards') {
        const awards = Array.isArray(slide.awards) ? slide.awards : [];
        const cards = awards
          .map(
            (aw, idx) => `
            <div class="award-card" style="--award-delay: ${idx * 90}ms">
              <div class="award-head">
                <span class="award-badge">${escapeHtml(aw.badge || String(idx + 1).padStart(2, '0'))}</span>
                <span class="award-category">${escapeHtml(aw.category || '')}</span>
              </div>
              <h3 class="award-winner">${escapeHtml(aw.winner || '')}</h3>
              ${aw.reason ? `<p class="award-reason">${escapeHtml(aw.reason)}</p>` : ''}
            </div>`
          )
          .join('');
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>` : ''}
          <div class="awards-grid">${cards}</div>
        `;
      }

      if (slide.type === 'contrast') {
        const rows = (slide.items || [])
          .map(
            (it) => `
            <div class="contrast-row">
              <div class="contrast-before">${escapeHtml(it.before)}</div>
              <div class="contrast-after">${escapeHtml(it.after)}</div>
            </div>`
          )
          .join('');
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          <div class="contrast-list">${rows}</div>
        `;
      }

      if (slide.type === 'message') {
        const cleanQuote = String(slide.quote || '').replace(/^[“"]|[”"]$/g, '');
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          <div class="quote-card">
            <span class="quote-mark" aria-hidden="true">“</span>
            <p class="quote-text">${escapeHtml(cleanQuote)}</p>
            ${slide.signature ? `<div class="quote-sign">${escapeHtml(slide.signature)}</div>` : ''}
          </div>
        `;
      }

      if (slide.type === 'outro') {
        const collageIdx = SLIDES.findIndex((s) => s.type === 'collage');
        el.innerHTML = `
          <span class="kicker">${escapeHtml(slide.kicker || '')}</span>
          <h2 class="display-title">${escapeHtml(slide.title || '')}</h2>
          <div class="hairline" aria-hidden="true"></div>
          <p class="slide-subtitle">${escapeHtml(slide.subtitle || '')}</p>
          <div class="outro-actions">
            <button type="button" class="btn-primary" data-action="replay">${escapeHtml(slide.replayLabel || 'Volver al inicio')}</button>
            ${collageIdx !== -1 ? `<button type="button" class="btn-ghost" data-action="open-gallery">Ver galería</button>` : ''}
          </div>
          <button type="button" class="secret-star" data-secret-trigger aria-label="Símbolo oculto">✦</button>
        `;

        el.querySelector('[data-action="replay"]').addEventListener('click', () => goToSlide(0));

        const galBtn = el.querySelector('[data-action="open-gallery"]');
        if (galBtn) galBtn.addEventListener('click', () => goToSlide(collageIdx));

        el.querySelector('[data-secret-trigger]').addEventListener('click', (e) => {
          e.stopPropagation();
          secretTapCount += 1;
          clearTimeout(secretTapTimer);
          secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1200);
          if (secretTapCount >= 3) {
            secretTapCount = 0;
            openSecretModal();
          }
        });
      }

      slidesWrapper.appendChild(el);
    });
  }

  // ============================================================
  // AVISO INICIAL ANTES DE COMENZAR
  // ============================================================
  function shouldShowNotice() {
    const cfg = getNoticeConfig();
    if (!cfg.enabled || !noticeScreen) return false;
    if (cfg.showOncePerSession) {
      try {
        if (sessionStorage.getItem(noticeStorageKey) === '1') return false;
      } catch (_) {}
    }
    return true;
  }

  function openNoticeScreen() {
    if (!noticeScreen) return;
    const cfg = getNoticeConfig();
    pauseMainSlideVideo();

    if (noticeKicker) {
      noticeKicker.innerHTML = highlightAsterisks(cfg.kicker || 'Antes de comenzar');
    }
    if (noticeTitle) {
      noticeTitle.innerHTML = highlightAsterisks(cfg.title || 'Un aviso.');
    }
    if (noticeText) {
      const rawText = cfg.text ?? 'Presta atención a las cosas. Si no entiendes algo, por favor investiga*.';
      noticeText.innerHTML = highlightAsterisks(rawText).replace(/\n/g, '<br>');
    }
    if (noticeBtn) {
      noticeBtn.textContent = cfg.buttonLabel || 'Entendido';
    }

    isNoticeOpen = true;
    noticeScreen.classList.add('is-open');
    noticeScreen.setAttribute('aria-hidden', 'false');
    if (appShell) appShell.inert = true;

    if (noticeBtn) {
      setTimeout(() => {
        if (isNoticeOpen) noticeBtn.focus();
      }, 40);
    }
  }

  function closeNoticeScreen() {
    if (!isNoticeOpen || !noticeScreen) return;
    const cfg = getNoticeConfig();
    if (cfg.showOncePerSession) {
      try {
        sessionStorage.setItem(noticeStorageKey, '1');
      } catch (_) {}
    }

    if (noticeBtn && document.activeElement === noticeBtn) {
      noticeBtn.blur();
    }

    isNoticeOpen = false;
    lastFrameTime = null;
    noticeScreen.classList.remove('is-open');
    noticeScreen.setAttribute('aria-hidden', 'true');

    if (!isLocked) {
      if (appShell) appShell.inert = false;
      resumeActiveMainVideo();
    }
  }

  function initNoticeScreen() {
    if (!noticeScreen) return;
    if (!noticeInitialized && noticeBtn) {
      noticeInitialized = true;
      noticeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeNoticeScreen();
      });
    }
    if (!isLocked && shouldShowNotice()) {
      openNoticeScreen();
    }
  }

  // ============================================================
  // PANTALLA DE CLAVE PRINCIPAL (OPCIONAL)
  // ============================================================
  function initLockScreen() {
    const cfg = RECAP_CONFIG.lock || {};
    const expected = String(cfg.passcode ?? '').trim();
    if (!cfg.enabled || !expected || !lockScreen) return;

    const storageKey = `recap_unlocked_${RECAP_CONFIG.year || '2026'}`;
    if (cfg.rememberSession) {
      try {
        if (sessionStorage.getItem(storageKey) === '1') return;
      } catch (_) {}
    }

    lockKicker.textContent = cfg.kicker || 'Archivo privado';
    lockTitle.textContent = cfg.title || 'Antes de entrar.';
    lockSubtitle.textContent = cfg.subtitle || 'Ingresa la clave para abrir el recap.';
    lockInput.placeholder = cfg.placeholder || 'Clave secreta';
    lockSubmit.textContent = cfg.buttonLabel || 'Desbloquear';

    if (cfg.hint) {
      lockHint.textContent = cfg.hint;
      lockHint.hidden = false;
    }

    isLocked = true;
    lockScreen.classList.add('is-open');
    lockScreen.setAttribute('aria-hidden', 'false');
    if (appShell) appShell.inert = true;

    lockToggleVis.addEventListener('click', () => {
      const show = lockInput.type === 'password';
      lockInput.type = show ? 'text' : 'password';
      lockEyeOpen.hidden = show;
      lockEyeClosed.hidden = !show;
      lockInput.focus();
    });

    lockInput.addEventListener('input', () => {
      lockError.hidden = true;
    });

    lockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = String(lockInput.value || '').trim();
      const ok = cfg.caseSensitive
        ? entered === expected
        : entered.toLowerCase() === expected.toLowerCase();

      if (!ok) {
        lockError.textContent = cfg.errorText || 'Clave incorrecta.';
        lockError.hidden = false;
        lockCard.classList.remove('is-shaking');
        void lockCard.offsetWidth;
        lockCard.classList.add('is-shaking');
        lockInput.select();
        return;
      }

      if (cfg.rememberSession) {
        try {
          sessionStorage.setItem(storageKey, '1');
        } catch (_) {}
      }

      lockSubmit.disabled = true;
      lockInput.blur();
      lockSubmit.blur();
      lockScreen.classList.add('is-unlocking');

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => {
        lockScreen.classList.remove('is-open', 'is-unlocking');
        lockScreen.setAttribute('aria-hidden', 'true');
        lockSubmit.disabled = false;
        isLocked = false;
        lastFrameTime = null;

        if (shouldShowNotice()) {
          openNoticeScreen();
        } else {
          if (appShell) appShell.inert = false;
          resumeActiveMainVideo();
        }
      }, reduceMotion ? 0 : 380);
    });
  }

  // ============================================================
  // NAVEGACIÓN, VIDEOS Y TEMPORIZADOR
  // ============================================================
  function isStaticSlide(slide) {
    return slide.type === 'intro' || slide.type === 'outro';
  }

  function updateTimelineSlideUI(slideEl, slide, idx, shouldScroll = true) {
    const items = Array.isArray(slide?.items) ? slide.items : [];
    if (!slideEl || !items.length) return;
    const safeIdx = Math.max(0, Math.min(items.length - 1, idx));
    const item = items[safeIdx];

    const rail = slideEl.querySelector('[data-timeline-rail]');
    const fill = slideEl.querySelector('[data-timeline-fill]');
    if (fill) {
      const ratio = items.length > 1 ? safeIdx / (items.length - 1) : 1;
      fill.style.transform = `scaleX(${ratio})`;
    }

    const nodes = slideEl.querySelectorAll('[data-tl-idx]');
    nodes.forEach((n, i) => {
      n.classList.toggle('is-active', i === safeIdx);
      n.classList.toggle('is-done', i < safeIdx);
      n.setAttribute('aria-current', i === safeIdx ? 'true' : 'false');
    });

    if (rail && nodes[safeIdx]) {
      if (shouldScroll) {
        const node = nodes[safeIdx];
        const targetLeft = node.offsetLeft - rail.clientWidth / 2 + node.offsetWidth / 2;
        rail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      } else if (safeIdx === 0) {
        rail.scrollLeft = 0;
      }
    }

    const card = slideEl.querySelector('[data-timeline-card]');
    if (!card) return;

    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = '';

    card.innerHTML = `
      <div class="timeline-card-meta">
        <span class="timeline-card-date">${highlightAsterisks(item.date || item.month || '')}</span>
        ${item.tag ? `<span class="timeline-card-tag">${highlightAsterisks(item.tag)}</span>` : ''}
      </div>
      ${item.image ? `<div class="timeline-card-thumb" data-tl-thumb></div>` : ''}
      <h3 class="timeline-card-title">${highlightAsterisks(item.title || '')}</h3>
      ${item.detail ? `<p class="timeline-card-detail">${highlightAsterisks(item.detail)}</p>` : ''}
      <div class="timeline-controls">
        <span class="timeline-counter">${String(safeIdx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>
        <div class="timeline-nav-group">
          <button type="button" class="timeline-nav-btn" data-tl-step="-1" aria-label="Hito anterior" ${safeIdx === 0 ? 'disabled' : ''}>‹</button>
          <button type="button" class="timeline-nav-btn" data-tl-step="1" aria-label="Siguiente hito" ${safeIdx === items.length - 1 ? 'disabled' : ''}>›</button>
        </div>
      </div>
    `;

    const thumbWrap = card.querySelector('[data-tl-thumb]');
    if (thumbWrap && item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title || item.month || 'Hito';
      img.decoding = 'async';
      img.style.objectPosition = item.position || 'center';
      img.addEventListener('error', () => thumbWrap.remove());
      thumbWrap.appendChild(img);
    }

    card.querySelectorAll('[data-tl-step]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        timelineManualPaused = true;
        timelineActiveIdx = Math.max(0, Math.min(items.length - 1, safeIdx + Number(btn.dataset.tlStep)));
        updateTimelineSlideUI(slideEl, slide, timelineActiveIdx, true);
      });
    });
  }

  function animateStats(slideEl) {
    slideEl.querySelectorAll('[data-stat-target]').forEach((node) => {
      const target = Number(node.dataset.statTarget);
      const prefix = node.dataset.prefix || '';
      const suffix = node.dataset.suffix || '';
      if (!Number.isFinite(target)) {
        node.textContent = `${prefix}${node.dataset.statTarget}${suffix}`;
        return;
      }
      const start = performance.now();
      const dur = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function updateProgressVisuals() {
    const fills = progressBar.querySelectorAll('.progress-fill');
    const slide = SLIDES[currentSlide];
    const dur = slide.duration || RECAP_CONFIG.defaultSlideDuration || 15000;
    const pct = Math.min(1, elapsed / dur);

    fills.forEach((fill, idx) => {
      if (idx < currentSlide) fill.style.transform = 'scaleX(1)';
      else if (idx === currentSlide) fill.style.transform = `scaleX(${isStaticSlide(slide) ? 1 : pct})`;
      else fill.style.transform = 'scaleX(0)';
    });
  }

  function updateDockNav() {
    if (!dockNav) return;
    const slide = SLIDES[currentSlide];
    const isFirst = currentSlide === 0;
    const isLast = currentSlide === SLIDES.length - 1;

    if (prevSlideBtn) prevSlideBtn.disabled = isFirst;
    if (nextSlideBtn) nextSlideBtn.disabled = false;
    if (nextSlideLabel) nextSlideLabel.textContent = isLast ? 'Replay' : (isFirst ? 'Entrar' : 'Siguiente');
    if (dockCaption) dockCaption.textContent = getSlideCaption(slide);
  }

  function goToSlide(index) {
    const target = Math.max(0, Math.min(SLIDES.length - 1, index));

    const prevEl = slidesWrapper.querySelector('.slide.is-active');
    if (prevEl) {
      pauseMainSlideVideo(prevEl);
      prevEl.classList.remove('is-active', 'is-animating');
    }

    currentSlide = target;
    elapsed = 0;
    lastFrameTime = null;
    timelineActiveIdx = 0;
    timelineManualPaused = false;
    closeStoryDrawer({ restoreFocus: false });
    preloadSlideAssets(currentSlide + 1);

    const activeEl = slidesWrapper.querySelector(`.slide[data-index="${currentSlide}"]`);
    if (activeEl) {
      activeEl.classList.add('is-active');
      activeEl.scrollTop = 0;
      const collageScroll = activeEl.querySelector('.collage-scroll');
      if (collageScroll) collageScroll.scrollTop = 0;

      if (SLIDES[currentSlide].type === 'media') {
        const vid = activeEl.querySelector('[data-media-frame] video');
        if (vid) {
          vid.currentTime = 0;
          if (!isLocked && !isNoticeOpen) {
            vid.play().catch(() => {});
          }
        }
      }
      if (SLIDES[currentSlide].type === 'stats') {
        animateStats(activeEl);
      }
      if (SLIDES[currentSlide].type === 'timeline') {
        updateTimelineSlideUI(activeEl, SLIDES[currentSlide], 0, false);
      }
      if (SLIDES[currentSlide].type === 'awards-intro' || SLIDES[currentSlide].type === 'awards') {
        activeEl.classList.remove('is-animating');
        void activeEl.offsetWidth;
        activeEl.classList.add('is-animating');
      }
    }

    const slide = SLIDES[currentSlide];
    document.documentElement.style.setProperty('--accent', slide.accent || '#d4a373');
    slideCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(SLIDES.length).padStart(2, '0')}`;
    pauseTimerBtn.hidden = isStaticSlide(slide) || !RECAP_CONFIG.autoAdvance;
    updateDockNav();
    updateProgressVisuals();
  }

  function isTimerPaused() {
    const slide = SLIDES[currentSlide];
    return (
      isLocked ||
      isNoticeOpen ||
      !RECAP_CONFIG.autoAdvance ||
      userPausedTimer ||
      isStaticSlide(slide) ||
      (slide.type === 'timeline' && timelineManualPaused) ||
      storyDrawer.classList.contains('is-open') ||
      secretModal.classList.contains('is-open') ||
      document.hidden
    );
  }

  function tick(now) {
    if (lastFrameTime === null) lastFrameTime = now;
    const delta = Math.min(250, Math.max(0, now - lastFrameTime));
    lastFrameTime = now;

    if (
      secretModal.classList.contains('is-open') &&
      activeSecretView === 'viewer' &&
      activeSecretCard &&
      secretMediaSlides.length > 0 &&
      secretMessagePanel?.hidden &&
      !secretIsHolding &&
      !document.hidden
    ) {
      if (secretCurrentVideo && !secretMediaFailed && !secretCurrentVideo.paused) {
        if (Number.isFinite(secretCurrentVideo.duration) && secretCurrentVideo.duration > 0) {
          secretCurrentDuration = secretCurrentVideo.duration * 1000;
        }
        secretElapsed = secretCurrentVideo.currentTime * 1000;
      } else if (!secretCurrentVideo || secretMediaFailed) {
        secretElapsed += delta;
      }

      if (secretElapsed >= secretCurrentDuration) {
        if (activeSecretSlideIdx < secretMediaSlides.length - 1) {
          renderSecretSlide(activeSecretCard, activeSecretSlideIdx + 1);
        } else {
          secretElapsed = secretCurrentDuration;
          updateSecretProgressVisuals();
        }
      } else {
        updateSecretProgressVisuals();
      }
    }

    if (!isTimerPaused()) {
      elapsed += delta;
      const slide = SLIDES[currentSlide];
      const dur = slide.duration || RECAP_CONFIG.defaultSlideDuration || 15000;

      if (slide.type === 'timeline' && !timelineManualPaused) {
        const items = Array.isArray(slide.items) ? slide.items : [];
        if (items.length > 1) {
          const nextIdx = Math.min(items.length - 1, Math.floor((elapsed / dur) * items.length));
          if (nextIdx !== timelineActiveIdx) {
            timelineActiveIdx = nextIdx;
            const activeEl = slidesWrapper.querySelector(`.slide[data-index="${currentSlide}"]`);
            if (activeEl) updateTimelineSlideUI(activeEl, slide, nextIdx, true);
          }
        }
      }

      if (elapsed >= dur) {
        if (currentSlide < SLIDES.length - 1) goToSlide(currentSlide + 1);
      } else {
        updateProgressVisuals();
      }
    }
    requestAnimationFrame(tick);
  }

  pauseTimerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    userPausedTimer = !userPausedTimer;
    pauseTimerBtn.setAttribute('aria-pressed', String(userPausedTimer));
    timerPauseIcon.hidden = userPausedTimer;
    timerPlayIcon.hidden = !userPausedTimer;
  });

  if (prevSlideBtn) {
    prevSlideBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  }

  if (nextSlideBtn) {
    nextSlideBtn.addEventListener('click', () => {
      if (currentSlide >= SLIDES.length - 1) goToSlide(0);
      else goToSlide(currentSlide + 1);
    });
  }

  // Swipe móvil horizontal
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartedInteractive = false;

  slidesWrapper.addEventListener('touchstart', (e) => {
    touchStartedInteractive = Boolean(
      e.target.closest('button, a, input, .collage-scroll, .collage-grid, .timeline-rail, .timeline-controls')
    );
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  slidesWrapper.addEventListener('touchend', (e) => {
    if (touchStartedInteractive) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goToSlide(currentSlide + 1);
      else goToSlide(currentSlide - 1);
    }
  }, { passive: true });

  // Tap izquierda/derecha en el área libre de la slide
  slidesWrapper.addEventListener('click', (e) => {
    if (
      e.target.closest(
        'button, a, input, .progress-seg, .collage-scroll, .collage-grid, .timeline-rail, .timeline-controls'
      )
    ) {
      return;
    }
    if (SLIDES[currentSlide].type === 'intro') return;
    const rect = slidesWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.3) goToSlide(currentSlide - 1);
    else goToSlide(currentSlide + 1);
  });

  document.addEventListener('keydown', (e) => {
    if (isLocked) {
      trapFocus(lockCard, e);
      return;
    }

    if (isNoticeOpen) {
      trapFocus(noticeCard, e);
      if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        (e.key === ' ' && !e.target.closest('button, a, input, textarea, select'))
      ) {
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (secretModal.classList.contains('is-open') && secretMessagePanel && !secretMessagePanel.hidden) {
        if (!secretMediaSlides.length) showSecretCardsView();
        else hideSecretMessagePanel({ resume: true });
        return;
      }
      closeStoryDrawer();
      closeSecretModal();
      return;
    }

    if (secretModal.classList.contains('is-open')) {
      trapFocus(secretCardEl, e);
      if (activeSecretView === 'viewer' && activeSecretCard && secretMessagePanel?.hidden) {
        if (e.key === 'ArrowRight') renderSecretSlide(activeSecretCard, activeSecretSlideIdx + 1);
        if (e.key === 'ArrowLeft') renderSecretSlide(activeSecretCard, activeSecretSlideIdx - 1);
      }
      return;
    }

    if (storyDrawer.classList.contains('is-open')) {
      trapFocus(storyDrawer.querySelector('.drawer-panel'), e);
      return;
    }

    if (e.key === 'ArrowRight') goToSlide(currentSlide + 1);
    if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
    if (e.key === ' ' && !e.target.closest('input, textarea, button, select') && !isStaticSlide(SLIDES[currentSlide]) && RECAP_CONFIG.autoAdvance) {
      e.preventDefault();
      userPausedTimer = !userPausedTimer;
      pauseTimerBtn.setAttribute('aria-pressed', String(userPausedTimer));
      timerPauseIcon.hidden = userPausedTimer;
      timerPlayIcon.hidden = !userPausedTimer;
    }
  });

  initLockScreen();
  buildProgressBars();
  buildSlides();
  initNoticeScreen();
  goToSlide(0);
  requestAnimationFrame(tick);
})();