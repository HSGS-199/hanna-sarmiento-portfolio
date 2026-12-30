(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector('#theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const menuToggle = document.querySelector('.mobile-menu');
  const nav = document.querySelector('#primary-nav');
  const progress = document.querySelector('#scroll-progress');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme: light is the initial presentation; visitors can switch and their choice is remembered.
  let storedTheme = null;
  try { storedTheme = localStorage.getItem('hanna-portfolio-theme'); } catch (_) {}
  const initialTheme = storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : 'light';
  root.dataset.theme = initialTheme;
  updateThemeControl(initialTheme);

  function updateThemeControl(theme) {
    const isDark = theme === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to day mode' : 'Switch to night mode');
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.title = isDark ? 'Switch to day mode' : 'Switch to night mode';
    }
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#050d1e' : '#f7f6f4');
  }

  themeToggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    updateThemeControl(nextTheme);
    try { localStorage.setItem('hanna-portfolio-theme', nextTheme); } catch (_) {}
    // Refresh the network palette without restarting its motion.
    setCanvasPalette(nextTheme);
  });

  // Mobile navigation.
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav?.classList.toggle('open', !open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMobileNav()));
  function closeMobileNav() {
    nav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  }
  window.addEventListener('resize', () => { if (window.innerWidth > 680) closeMobileNav(); });

  // Copy the contact email address with visible, accessible feedback.
  const copyEmailButton = document.querySelector('[data-copy-email]');
  if (copyEmailButton) {
    const emailAddress = copyEmailButton.dataset.copyEmail || 'sarmientohanna91@gmail.com';
    const label = copyEmailButton.querySelector('.contact-action-copy small');
    const icon = copyEmailButton.querySelector('.contact-action-arrow');
    const originalLabel = label?.textContent || 'COPY EMAIL ADDRESS';
    const originalIcon = icon?.textContent || '⧉';
    let feedbackTimer = 0;

    function legacyCopy(text) {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      field.style.pointerEvents = 'none';
      document.body.appendChild(field);
      field.select();
      field.setSelectionRange(0, field.value.length);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      field.remove();
      return copied;
    }

    copyEmailButton.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(emailAddress);
          copied = true;
        } else {
          copied = legacyCopy(emailAddress);
        }
      } catch (_) {
        copied = legacyCopy(emailAddress);
      }

      window.clearTimeout(feedbackTimer);
      copyEmailButton.classList.toggle('is-copied', copied);
      if (label) label.textContent = copied ? 'EMAIL COPIED!' : 'COPY FAILED · SELECT EMAIL';
      if (icon) icon.textContent = copied ? '✓' : '⧉';
      copyEmailButton.setAttribute('aria-label', copied
        ? 'Email address copied to clipboard'
        : 'Could not copy automatically. Email address is sarmientohanna91@gmail.com');

      feedbackTimer = window.setTimeout(() => {
        copyEmailButton.classList.remove('is-copied');
        if (label) label.textContent = originalLabel;
        if (icon) icon.textContent = originalIcon;
        copyEmailButton.setAttribute('aria-label', 'Copy email address sarmientohanna91@gmail.com to clipboard');
      }, copied ? 2200 : 3200);
    });
  }

  // Scroll progress and current top-navigation section indication.
  const sections = [...document.querySelectorAll('[data-section]')];
  const navLinks = [...document.querySelectorAll('.nav-link')];
  let scrollQueued = false;
  function updateScrollUI() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;

    let activeId = 'home';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.43) activeId = section.id;
    }
    navLinks.forEach(link => link.classList.toggle('is-current', link.getAttribute('href') === `#${activeId}`));
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      requestAnimationFrame(updateScrollUI);
      scrollQueued = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  updateScrollUI();

  // Reveal content in a considered sequence as it enters the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.querySelectorAll(':scope > .reveal')];
        const siblingIndex = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${Math.min(Math.max(siblingIndex, 0) * 75, 300)}ms`;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Research photo carousel: automatically rotates through all ICITE 2025 photographs.
  // Reduced-motion preferences disable the visual transition, not the requested slideshow.
  // Version 37: autoplay is not paused by pointer hover or keyboard focus.
  const researchCarousel = document.querySelector('[data-research-carousel]');
  if (researchCarousel) {
    const slides = [...researchCarousel.querySelectorAll('.research-slide')];
    const dots = [...researchCarousel.querySelectorAll('.research-carousel-dot')];
    const caption = researchCarousel.querySelector('.photo-caption');
    const intervalMs = 4000;
    let activeIndex = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
    let carouselTimer = null;
    let isInView = false;

    const showSlide = (nextIndex) => {
      if (!slides.length) return;
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, index) => {
        const active = index === activeIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, index) => {
        const active = index === activeIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', String(active));
      });
      if (caption) caption.textContent = slides[activeIndex].dataset.caption || '';
    };

    const stopAutoplay = () => {
      if (carouselTimer !== null) window.clearTimeout(carouselTimer);
      carouselTimer = null;
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (document.hidden || !isInView || slides.length < 2) return;
      carouselTimer = window.setTimeout(() => {
        showSlide(activeIndex + 1);
        startAutoplay();
      }, intervalMs);
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showSlide(index);
        startAutoplay();
      });
    });

    // Continue rotating while hovered or focused; pause only when the page is hidden
    // or the photo viewer leaves the viewport.
    document.addEventListener('visibilitychange', startAutoplay);

    showSlide(activeIndex);

    if ('IntersectionObserver' in window) {
      // Begin the first four-second interval only when a meaningful part of
      // the photo viewer is on screen. Pause off-screen and resume on return.
      const carouselObserver = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        isInView = Boolean(entry && entry.isIntersecting);
        startAutoplay();
      }, { threshold: 0.12, rootMargin: '0px' });
      carouselObserver.observe(researchCarousel);
    } else {
      // Fallback for older browsers without IntersectionObserver support.
      isInView = true;
      startAutoplay();
    }
  }

  // Certificate viewer: original document alongside concise credential highlights.
  const viewer = document.querySelector('#certificate-viewer');
  const viewerImage = viewer?.querySelector('.viewer-document img');
  const viewerTitle = viewer?.querySelector('.viewer-title');
  const viewerMeta = viewer?.querySelector('.viewer-meta');
  const viewerIntro = viewer?.querySelector('.viewer-intro');
  const viewerSkills = viewer?.querySelector('.viewer-skills');
  const viewerSkillsLabel = viewer?.querySelector('.viewer-skills-label');
  const viewerDivider = viewer?.querySelector('.viewer-divider');
  const pdfLink = viewer?.querySelector('.viewer-pdf-link');
  const verifyLink = viewer?.querySelector('.viewer-verification-link');
  const viewerInstitution = viewer?.querySelector('.viewer-institution');
  const viewerInstitutionImage = viewerInstitution?.querySelector('img');
  const viewerInstitutionLabel = viewerInstitution?.querySelector('span');
  document.querySelectorAll('.credential-card[data-image], .additional-credential-view[data-image], .research-certificate-trigger[data-image], .conference-link[data-image]').forEach(card => {
    card.addEventListener('click', () => {
      if (!viewer || !viewerImage) return;
      viewerImage.src = card.dataset.image;
      viewerImage.alt = card.dataset.alt || 'Certificate preview';
      if (viewerTitle) viewerTitle.textContent = card.dataset.title || 'Certificate';
      if (viewerMeta) viewerMeta.textContent = card.dataset.meta || '';
      if (viewerIntro) {
        viewerIntro.textContent = card.dataset.intro || '';
        viewerIntro.hidden = !card.dataset.intro;
      }
      if (viewerInstitution && viewerInstitutionImage && viewerInstitutionLabel) {
        if (card.dataset.institutionImage) {
          viewerInstitutionImage.src = card.dataset.institutionImage;
          viewerInstitutionImage.alt = card.dataset.institutionAlt || 'Institutional logo';
          viewerInstitutionLabel.textContent = card.dataset.institutionName || 'Institutional affiliation';
          viewerInstitution.hidden = false;
        } else {
          viewerInstitution.hidden = true;
          viewerInstitutionImage.removeAttribute('src');
          viewerInstitutionImage.alt = '';
          viewerInstitutionLabel.textContent = '';
        }
      }
      const hasSkills = Boolean((card.dataset.skills || '').trim());
      if (viewerDivider) viewerDivider.hidden = !hasSkills;
      if (viewerSkillsLabel) {
        viewerSkillsLabel.textContent = card.dataset.skillsLabel || 'Skills Acquired';
        viewerSkillsLabel.hidden = !hasSkills;
      }
      if (viewerSkills) {
        viewerSkills.replaceChildren();
        (card.dataset.skills || '').split('|').filter(Boolean).forEach(skill => {
          const item = document.createElement('li');
          item.textContent = skill;
          viewerSkills.append(item);
        });
        viewerSkills.hidden = !hasSkills;
      }
      if (pdfLink) {
        if (card.dataset.pdf) {
          pdfLink.href = card.dataset.pdf;
          pdfLink.hidden = false;
        } else {
          pdfLink.hidden = true;
          pdfLink.removeAttribute('href');
        }
      }
      if (verifyLink) {
        if (card.dataset.verify) {
          verifyLink.href = card.dataset.verify;
          verifyLink.hidden = false;
        } else {
          verifyLink.hidden = true;
          verifyLink.removeAttribute('href');
        }
      }
      if (typeof viewer.showModal === 'function') viewer.showModal();
      else viewer.setAttribute('open', '');
    });
  });
  document.querySelector('.viewer-close')?.addEventListener('click', () => viewer?.close());
  viewer?.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer?.addEventListener('close', () => {
    if (viewerImage) viewerImage.src = '';
    if (viewerInstitution && viewerInstitutionImage && viewerInstitutionLabel) {
      viewerInstitution.hidden = true;
      viewerInstitutionImage.removeAttribute('src');
      viewerInstitutionLabel.textContent = '';
    }
  });

  // PredScan project detail viewer: a structured case-study modal.
  const predscanViewer = document.querySelector('#predscan-detail-viewer');
  document.querySelector('.predscan-open-details')?.addEventListener('click', () => {
    if (!predscanViewer) return;
    if (typeof predscanViewer.showModal === 'function') predscanViewer.showModal();
    else predscanViewer.setAttribute('open', '');
  });
  document.querySelector('.project-detail-close')?.addEventListener('click', () => predscanViewer?.close());
  predscanViewer?.addEventListener('click', event => {
    if (event.target === predscanViewer) predscanViewer.close();
  });

  // PDF viewer: desktop keeps the native iframe experience; mobile uses PDF.js canvas pages
  // because several Android in-app browsers show only a file card for PDFs inside iframes.
  const presentationViewer = document.querySelector('#presentation-viewer');
  const presentationFrame = presentationViewer?.querySelector('.presentation-frame');
  const mobilePdfViewer = presentationViewer?.querySelector('.pdf-mobile-viewer');
  const mobilePdfTitle = presentationViewer?.querySelector('.pdf-mobile-title');
  const mobilePdfOpen = presentationViewer?.querySelector('.pdf-mobile-open');
  const mobilePdfStatus = presentationViewer?.querySelector('.pdf-mobile-status');
  const mobilePdfPages = presentationViewer?.querySelector('.pdf-mobile-pages');
  const mobilePdfMode = () => window.matchMedia('(max-width: 760px)').matches;
  let activePdfLoadingTask = null;
  let pdfJsPromise = null;
  let pdfPageObserver = null;

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsPromise) return pdfJsPromise;
    const sources = [
      {script: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', worker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'},
      {script: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'}
    ];
    pdfJsPromise = (async () => {
      for (const source of sources) {
        try {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = source.script;
            script.async = true;
            script.onload = resolve;
            script.onerror = () => { script.remove(); reject(new Error('PDF viewer library could not be loaded.')); };
            document.head.append(script);
          });
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = source.worker;
            return window.pdfjsLib;
          }
        } catch (_) { /* Try the alternate CDN before using the original-file fallback. */ }
      }
      throw new Error('The mobile PDF viewer could not be loaded.');
    })();
    return pdfJsPromise;
  }

  async function renderMobilePdf(source, title) {
    if (!mobilePdfViewer || !mobilePdfPages || !mobilePdfStatus || !mobilePdfOpen) return;
    if (activePdfLoadingTask) {
      try { await activePdfLoadingTask.destroy(); } catch (_) {}
      activePdfLoadingTask = null;
    }
    if (pdfPageObserver) { pdfPageObserver.disconnect(); pdfPageObserver = null; }
    mobilePdfPages.replaceChildren();
    mobilePdfTitle.textContent = title;
    mobilePdfOpen.href = source;
    mobilePdfStatus.textContent = 'Loading document…';
    mobilePdfStatus.hidden = false;

    try {
      const pdfjs = await loadPdfJs();
      const documentUrl = new URL(source, document.baseURI).href;
      const loadingTask = pdfjs.getDocument({url: documentUrl, withCredentials: false});
      activePdfLoadingTask = loadingTask;
      const pdfDocument = await loadingTask.promise;
      if (!presentationViewer?.open) return;
      mobilePdfStatus.textContent = `${pdfDocument.numPages} page${pdfDocument.numPages === 1 ? '' : 's'} · Scroll to read`;
      const pageElements = [];
      for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
        const pageShell = document.createElement('section');
        pageShell.className = 'pdf-page-shell';
        pageShell.dataset.pageNumber = String(pageNumber);
        pageShell.setAttribute('aria-label', `Page ${pageNumber}`);
        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page-canvas';
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', `PDF page ${pageNumber}`);
        pageShell.append(canvas);
        mobilePdfPages.append(pageShell);
        pageElements.push({pageShell, canvas, pageNumber, rendered: false});
      }

      const renderPage = async item => {
        if (item.rendered || !presentationViewer?.open) return;
        item.rendered = true;
        try {
          const page = await pdfDocument.getPage(item.pageNumber);
          const baseViewport = page.getViewport({scale: 1});
          const availableWidth = Math.max(260, mobilePdfPages.clientWidth - 16);
          const scale = availableWidth / baseViewport.width;
          const viewport = page.getViewport({scale});
          const outputScale = Math.min(window.devicePixelRatio || 1, 2);
          const context = item.canvas.getContext('2d', {alpha: false});
          item.canvas.width = Math.floor(viewport.width * outputScale);
          item.canvas.height = Math.floor(viewport.height * outputScale);
          item.canvas.style.width = `${Math.floor(viewport.width)}px`;
          item.canvas.style.height = `${Math.floor(viewport.height)}px`;
          item.pageShell.classList.add('is-rendered');
          await page.render({
            canvasContext: context,
            viewport,
            transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0]
          }).promise;
          page.cleanup();
        } catch (error) {
          item.rendered = false;
          item.pageShell.classList.add('pdf-page-error');
          item.pageShell.textContent = `Page ${item.pageNumber} could not be displayed. Use “Open original PDF” above.`;
          console.warn('PDF page render failed:', error);
        }
      };

      if ('IntersectionObserver' in window) {
        pdfPageObserver = new IntersectionObserver(entries => {
          entries.filter(entry => entry.isIntersecting).forEach(entry => {
            const item = pageElements[Number(entry.target.dataset.pageNumber) - 1];
            if (item) { renderPage(item); pdfPageObserver?.unobserve(entry.target); }
          });
        }, {root: mobilePdfPages, rootMargin: '700px 0px'});
        pageElements.forEach(item => pdfPageObserver.observe(item.pageShell));
      } else {
        for (const item of pageElements.slice(0, 3)) await renderPage(item);
      }
    } catch (error) {
      mobilePdfStatus.textContent = 'This browser could not display the PDF inline. Use the button below to open the original file.';
      console.warn('Mobile PDF viewer fallback:', error);
    }
  }

  function openPresentationPdf(source, dialogTitle) {
    if (!presentationViewer || !presentationFrame || !source) return;
    presentationViewer.setAttribute('aria-label', dialogTitle);
    if (mobilePdfMode() && mobilePdfViewer) {
      presentationFrame.hidden = true;
      mobilePdfViewer.hidden = false;
      presentationFrame.src = 'about:blank';
    } else {
      if (mobilePdfViewer) mobilePdfViewer.hidden = true;
      presentationFrame.hidden = false;
      presentationFrame.title = dialogTitle;
      presentationFrame.src = `${source}#toolbar=1&navpanes=0&view=FitH`;
    }
    if (typeof presentationViewer.showModal === 'function') presentationViewer.showModal();
    else presentationViewer.setAttribute('open', '');
    if (mobilePdfMode()) renderMobilePdf(source, dialogTitle);
  }

  document.querySelectorAll('.presentation-view-trigger[data-presentation-src]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const source = trigger.dataset.presentationSrc;
      const dialogTitle = trigger.dataset.dialogTitle || 'Research document preview';
      openPresentationPdf(source, dialogTitle);
    });
  });

  // On phones, open original certificate PDFs in the same PDF.js viewer instead of leaving
  // users with an embedded-browser file card. Desktop keeps the existing new-tab PDF link.
  pdfLink?.addEventListener('click', event => {
    if (!mobilePdfMode() || !pdfLink.href) return;
    event.preventDefault();
    const source = pdfLink.href;
    const title = viewerTitle?.textContent || 'Certificate PDF';
    viewer?.close();
    openPresentationPdf(source, title);
  });

  document.querySelector('.presentation-close')?.addEventListener('click', () => presentationViewer?.close());
  presentationViewer?.addEventListener('click', event => {
    if (event.target === presentationViewer) presentationViewer.close();
  });
  presentationViewer?.addEventListener('close', () => {
    if (pdfPageObserver) { pdfPageObserver.disconnect(); pdfPageObserver = null; }
    if (activePdfLoadingTask) { activePdfLoadingTask.destroy().catch(() => {}); activePdfLoadingTask = null; }
    if (mobilePdfPages) mobilePdfPages.replaceChildren();
    if (mobilePdfStatus) { mobilePdfStatus.textContent = ''; mobilePdfStatus.hidden = true; }
    if (mobilePdfViewer) mobilePdfViewer.hidden = true;
    if (presentationFrame) { presentationFrame.src = 'about:blank'; presentationFrame.title = 'Research document preview'; presentationFrame.hidden = false; }
    presentationViewer.setAttribute('aria-label', 'Research document preview');
  });

  // Animated network background. Motion is subtle and responds to the active theme.
  const canvas = document.querySelector('#data-canvas');
  const ctx = canvas?.getContext('2d');
  let particles = [];
  let pointer = { x: -1000, y: -1000 };
  let frame = 0;
  let width = 0;
  let height = 0;
  let palette = { line: 'rgba(49,95,189,', dot: 'rgba(38,191,215,' };
  function setCanvasPalette(theme) {
    palette = theme === 'dark'
      ? { line: 'rgba(87,143,231,', dot: 'rgba(53,208,232,' }
      : { line: 'rgba(49,95,189,', dot: 'rgba(38,160,209,' };
  }
  setCanvasPalette(root.dataset.theme);

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(66, Math.max(26, Math.round((width * height) / 25000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .19,
      vy: (Math.random() - .5) * .19,
      r: Math.random() * 1.4 + .45,
      phase: Math.random() * Math.PI * 2
    }));
  }
  function drawNetwork() {
    if (!ctx || !canvas || document.hidden) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.phase += .012;
      if (p.x < -8 || p.x > width + 8) p.vx *= -1;
      if (p.y < -8 || p.y > height + 8) p.vy *= -1;
      const dxp = p.x - pointer.x;
      const dyp = p.y - pointer.y;
      const pd = Math.hypot(dxp, dyp);
      if (pd < 110 && pd > 0) { p.x += dxp / pd * .11; p.y += dyp / pd * .11; }
      const pulse = .52 + Math.sin(p.phase) * .22;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `${palette.dot}${pulse})`;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 125) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `${palette.line}${.11 * (1 - d / 125)})`;
          ctx.lineWidth = .65;
          ctx.stroke();
        }
      }
    }
    frame = requestAnimationFrame(drawNetwork);
  }
  if (canvas && ctx && !reduceMotion) {
    resizeCanvas();
    drawNetwork();
    window.addEventListener('resize', () => { cancelAnimationFrame(frame); resizeCanvas(); drawNetwork(); });
    window.addEventListener('pointermove', event => { pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else drawNetwork();
    });
  }
})();
