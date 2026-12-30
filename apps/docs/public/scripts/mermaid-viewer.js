(() => {
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 4.0;
  const ZOOM_STEP = 0.25;

  function getThemeBgColor() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const computed = getComputedStyle(document.documentElement)
      .getPropertyValue('--sl-color-bg')
      .trim();
    return computed || (isDark ? '#17181c' : '#ffffff');
  }

  function openSvgInNewTab(svgElement) {
    const clone = svgElement.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

    const viewBox = svgElement.viewBox && svgElement.viewBox.baseVal;
    if (viewBox && viewBox.width > 0 && viewBox.height > 0) {
      clone.setAttribute('width', String(Math.ceil(viewBox.width)));
      clone.setAttribute('height', String(Math.ceil(viewBox.height)));
    }

    clone.style.width = '';
    clone.style.maxWidth = 'none';
    clone.style.minWidth = '0';
    clone.style.backgroundColor = getThemeBgColor();
    clone.style.padding = '24px';

    const serializer = new XMLSerializer();
    const svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const win = window.open(url, '_blank', 'noopener');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  function bindDragToScroll(container) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let scrollLeft = 0;
    let scrollTop = 0;

    container.classList.add('mermaid-draggable');

    container.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      container.focus({ preventScroll: true });
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      scrollLeft = container.scrollLeft;
      scrollTop = container.scrollTop;
      container.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      container.scrollLeft = scrollLeft - dx;
      container.scrollTop = scrollTop - dy;
    });

    const stopDragging = () => {
      if (!isDragging) return;
      isDragging = false;
      container.classList.remove('is-dragging');
    };

    window.addEventListener('mouseup', stopDragging);
    container.addEventListener('mouseleave', stopDragging);
  }

  function enhanceMermaidBlock(container) {
    const svg = container.querySelector('svg');
    if (!svg) return;

    // Prevent astro-mermaid's flex centering from clipping top/left edges of large diagrams
    container.style.display = 'block';

    const viewBox = svg.viewBox && svg.viewBox.baseVal;
    const naturalWidth =
      viewBox && viewBox.width > 0
        ? viewBox.width
        : svg.getBoundingClientRect().width || 800;

    // Base readable width: wide diagrams (>= 900px) start at a readable scale instead of squishing
    const baseWidth =
      naturalWidth > 900
        ? Math.min(Math.round(naturalWidth), 2400)
        : Math.round(naturalWidth);

    if (container.dataset.svgViewerBound === 'true') {
      // Re-apply current zoom after Mermaid re-renders (e.g., on theme toggle)
      const currentZoom = Number(container.dataset.zoom || '1');
      svg.style.width = `${Math.round(baseWidth * currentZoom)}px`;
      svg.style.minWidth = `${Math.round(baseWidth * currentZoom)}px`;
      return;
    }

    container.dataset.svgViewerBound = 'true';
    container.dataset.zoom = '1';
    container.setAttribute('tabindex', '0');
    container.setAttribute('aria-label', 'Diagram interaktif: geser dengan mouse, Alt+Scroll atau +/- untuk zoom');

    svg.style.width = `${baseWidth}px`;
    svg.style.minWidth = `${baseWidth}px`;

    let wrapper = container.parentElement;
    if (!wrapper || !wrapper.classList.contains('mermaid-viewer-wrapper')) {
      wrapper = document.createElement('div');
      wrapper.className = 'mermaid-viewer-wrapper';
      container.parentNode.insertBefore(wrapper, container);
      wrapper.appendChild(container);
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'mermaid-viewer-toolbar';

    const hint = document.createElement('span');
    hint.className = 'mermaid-drag-hint';
    hint.textContent = 'Drag untuk geser • Alt+Scroll atau +/- untuk zoom';

    const actions = document.createElement('div');
    actions.className = 'mermaid-toolbar-actions';

    const zoomOutBtn = document.createElement('button');
    zoomOutBtn.type = 'button';
    zoomOutBtn.className = 'mermaid-zoom-btn';
    zoomOutBtn.textContent = '−';
    zoomOutBtn.title = 'Perkecil (Zoom Out, tombol -)';
    zoomOutBtn.setAttribute('aria-label', 'Perkecil diagram');

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'mermaid-zoom-btn mermaid-zoom-reset';
    resetBtn.textContent = '100%';
    resetBtn.title = 'Reset zoom ke 100% (tombol 0)';
    resetBtn.setAttribute('aria-label', 'Reset zoom diagram');

    const zoomInBtn = document.createElement('button');
    zoomInBtn.type = 'button';
    zoomInBtn.className = 'mermaid-zoom-btn';
    zoomInBtn.textContent = '+';
    zoomInBtn.title = 'Perbesar (Zoom In, tombol +)';
    zoomInBtn.setAttribute('aria-label', 'Perbesar diagram');

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'mermaid-open-btn';
    openBtn.textContent = '↗ Buka SVG di tab baru';
    openBtn.title = 'Buka diagram SVG ukuran penuh di tab baru';

    function setZoom(nextZoom, anchorClientX, anchorClientY) {
      const currentSvg = container.querySelector('svg');
      if (!currentSvg) return;

      const prevZoom = Number(container.dataset.zoom || '1');
      const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(nextZoom * 100) / 100));
      if (clamped === prevZoom) return;

      const vb = currentSvg.viewBox && currentSvg.viewBox.baseVal;
      const curNatural = vb && vb.width > 0 ? vb.width : baseWidth;
      const curBase = curNatural > 900 ? Math.min(Math.round(curNatural), 2400) : Math.round(curNatural);

      const rect = container.getBoundingClientRect();
      const offsetX = anchorClientX !== undefined ? anchorClientX - rect.left : rect.width / 2;
      const offsetY = anchorClientY !== undefined ? anchorClientY - rect.top : rect.height / 2;

      const ratio = clamped / prevZoom;
      const nextScrollLeft = (container.scrollLeft + offsetX) * ratio - offsetX;
      const nextScrollTop = (container.scrollTop + offsetY) * ratio - offsetY;

      container.dataset.zoom = String(clamped);
      const newWidth = `${Math.round(curBase * clamped)}px`;
      currentSvg.style.width = newWidth;
      currentSvg.style.minWidth = newWidth;

      container.scrollLeft = Math.max(0, nextScrollLeft);
      container.scrollTop = Math.max(0, nextScrollTop);

      resetBtn.textContent = `${Math.round(clamped * 100)}%`;
      zoomOutBtn.disabled = clamped <= MIN_ZOOM;
      zoomInBtn.disabled = clamped >= MAX_ZOOM;
    }

    zoomOutBtn.addEventListener('click', () => {
      setZoom(Number(container.dataset.zoom || '1') - ZOOM_STEP);
    });

    resetBtn.addEventListener('click', () => {
      setZoom(1);
    });

    zoomInBtn.addEventListener('click', () => {
      setZoom(Number(container.dataset.zoom || '1') + ZOOM_STEP);
    });

    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentSvg = container.querySelector('svg');
      if (currentSvg) openSvgInNewTab(currentSvg);
    });

    // Mouse wheel zoom (Alt + Wheel) centered on cursor without conflicting with browser Ctrl+Wheel zoom
    container.addEventListener(
      'wheel',
      (e) => {
        if (!e.altKey) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
        setZoom(Number(container.dataset.zoom || '1') + delta, e.clientX, e.clientY);
      },
      { passive: false }
    );

    // Keyboard zoom (+/-/0) when diagram container is focused
    container.addEventListener('keydown', (e) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom(Number(container.dataset.zoom || '1') + ZOOM_STEP);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom(Number(container.dataset.zoom || '1') - ZOOM_STEP);
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      }
    });

    actions.appendChild(zoomOutBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(zoomInBtn);
    actions.appendChild(openBtn);

    toolbar.appendChild(hint);
    toolbar.appendChild(actions);
    wrapper.insertBefore(toolbar, container);

    bindDragToScroll(container);
  }

  function initMermaidViewer() {
    const blocks = document.querySelectorAll('.sl-markdown-content pre.mermaid, .sl-markdown-content .mermaid');
    blocks.forEach((block) => {
      if (block.querySelector('svg')) {
        enhanceMermaidBlock(block);
      }
      const observer = new MutationObserver(() => {
        if (block.querySelector('svg')) {
          enhanceMermaidBlock(block);
        }
      });
      observer.observe(block, { childList: true, subtree: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMermaidViewer);
  } else {
    initMermaidViewer();
  }
})();
