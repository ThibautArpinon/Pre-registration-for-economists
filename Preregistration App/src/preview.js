let protocolPreview = null;

function drawPreviewSheet(canvas, parts, painter) {
  const scale = Math.min(2.5, Math.max(1, canvas.clientWidth / FORM_PAGE.width * (globalThis.devicePixelRatio || 1)));
  canvas.width = Math.round(FORM_PAGE.width * scale);
  canvas.height = Math.round(FORM_PAGE.height * scale);
  const c = canvas.getContext('2d');
  if (!c) return;
  c.scale(scale, scale);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, FORM_PAGE.width, FORM_PAGE.height);
  const yFromBottom = y => FORM_PAGE.height - y;
  const stroke = (x1, x2, y, color, size) => {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(x1, y);
    c.lineTo(x2, y);
    c.stroke();
  };
  drawProtocolPage(parts, painter, {
    rect(x, y, w, h, shade) {
      const top = yFromBottom(y) - h;
      if (shade) {
        c.fillStyle = '#' + FORM_COLORS.heading;
        c.fillRect(x, top, w, h);
      }
      c.strokeStyle = '#' + FORM_COLORS.grid;
      c.lineWidth = .55;
      c.strokeRect(x, top, w, h);
    },
    field(x, y, w, h) {
      const top = yFromBottom(y) - h;
      c.fillStyle = '#' + FORM_COLORS.field;
      c.fillRect(x, top, w, h);
      c.fillStyle = '#' + FORM_COLORS.fieldEdge;
      c.fillRect(x, top, 1.5, h);
    },
    rule(x1, x2, y) { stroke(x1, x2, yFromBottom(y), '#' + FORM_COLORS.grid, .45); },
    radio(x, y, selected) {
      c.strokeStyle = '#202020';
      c.lineWidth = .55;
      c.beginPath();
      c.arc(x, yFromBottom(y), 3.1, 0, Math.PI * 2);
      c.stroke();
      if (selected) {
        c.fillStyle = '#1d5b94';
        c.beginPath();
        c.arc(x, yFromBottom(y), 1.65, 0, Math.PI * 2);
        c.fill();
      }
    },
    text(runs, x, y, style) {
      c.font = (style.font ? style.font + ' ' : '') + style.size + 'px Arial, sans-serif';
      for (const {text, url, width, underline} of runs) {
        const color = '#' + (url ? FORM_COLORS.link : style.color || FORM_COLORS.ink);
        c.fillStyle = color;
        c.fillText(text, x, yFromBottom(y));
        if (url || style.underline || underline) stroke(x, x + width, yFromBottom(y - 1.5), color, .4);
        x += width;
      }
    },
  });
}

function previewCard() {
  return '<section class="card review-preview" aria-labelledby="protocol-preview-heading">' +
    '<div class="preview-header"><h2 class="review-heading" id="protocol-preview-heading">Protocol preview</h2>' +
    '<button class="button" type="button" data-action="preview-open">Enlarge preview</button></div>' +
    '<div class="preview-stage"><button class="preview-paper" type="button" data-action="preview-open" aria-label="Enlarge the document preview">' +
    '<canvas data-preview-thumb aria-hidden="true"></canvas></button></div>' +
    '<div class="preview-nav"><button class="button quiet" type="button" data-action="preview-previous">Previous page</button>' +
    '<output aria-live="polite" data-preview-page></output>' +
    '<button class="button quiet" type="button" data-action="preview-next">Next page</button></div></section>';
}

function refreshProtocolPreview(publication) {
  const thumbnail = document.querySelector('[data-preview-thumb]');
  const painter = pdfPainter(null);
  const pages = layoutPdfProtocol(publication, painter);
  protocolPreview = {painter, pages, index: 0, thumbnail};
  showPreviewPage(0);
}

function showPreviewPage(index) {
  if (!protocolPreview) return;
  const {pages, painter, thumbnail} = protocolPreview;
  const page = Math.max(0, Math.min(index, pages.length - 1));
  protocolPreview.index = page;
  drawPreviewSheet(thumbnail, pages[page], painter);
  document.querySelector('[data-preview-page]').textContent = 'Page ' + (page + 1) + ' of ' + pages.length;
  document.querySelector('[data-action="preview-previous"]').disabled = page === 0;
  document.querySelector('[data-action="preview-next"]').disabled = page === pages.length - 1;
}

function openProtocolPreview(opener) {
  const state = protocolPreview;
  const modal = document.querySelector('#protocol-dialog');
  if (!state || modal.open) return;
  const scroller = modal.querySelector('[data-preview-scroll]');
  const sheets = modal.querySelector('[data-preview-sheets]');
  const canvases = state.pages.map((_, index) => {
    const figure = document.createElement('figure');
    const canvas = document.createElement('canvas');
    const caption = document.createElement('figcaption');
    canvas.width = canvas.height = 1;
    canvas.setAttribute('aria-hidden', 'true');
    caption.textContent = 'Page ' + (index + 1) + ' of ' + state.pages.length;
    figure.append(canvas, caption);
    return figure;
  });
  const canvasIndex = new Map(canvases.map((figure, index) => [figure.firstChild, index]));
  sheets.replaceChildren(...canvases);
  modal.showModal();
  modal.querySelector('[data-preview-close]').focus();
  let zoom = 100;
  const active = new Set();
  const paint = canvas => drawPreviewSheet(canvas, state.pages[canvasIndex.get(canvas)], state.painter);
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) {
        active.add(target);
        paint(target);
      } else {
        active.delete(target);
        target.width = target.height = 1;
      }
    }
  }, {root: scroller, rootMargin: '350px 0px'});
  const resize = new ResizeObserver(() => active.forEach(paint));
  resize.observe(scroller);
  canvasIndex.forEach((_, canvas) => observer.observe(canvas));
  const down = modal.querySelector('[data-preview-zoom-out]');
  const up = modal.querySelector('[data-preview-zoom-in]');
  const reset = modal.querySelector('[data-preview-reset]');
  function setZoom(level) {
    const top = scroller.scrollTop / zoom;
    zoom = Math.max(100, Math.min(level, 250));
    sheets.style.width = zoom + '%';
    scroller.scrollTop = top * zoom;
    reset.textContent = zoom + '%';
    down.disabled = zoom === 100;
    up.disabled = zoom === 250;
    active.forEach(paint);
  }
  setZoom(100);
  canvases[state.index].scrollIntoView({block: 'start'});
  down.onclick = () => setZoom(zoom - 25);
  up.onclick = () => setZoom(zoom + 25);
  reset.onclick = () => setZoom(100);
  modal.addEventListener('close', () => {
    observer.disconnect();
    resize.disconnect();
    sheets.replaceChildren();
    down.onclick = up.onclick = reset.onclick = null;
    opener.focus({preventScroll: true});
  }, {once: true});
}
