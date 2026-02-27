document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const univers = params.get('univers') || 'dragon';
  const config = getUniversConfig(univers);
  const theme = getThemeForUnivers(univers);

  if (!config) {
    window.location.href = 'index.html';
    return;
  }

  // Apply dynamic theme via CSS custom properties
  applyTheme(theme, config);

  const galleryGrid = document.getElementById('gallery-grid');
  const emptyState = document.getElementById('empty-state');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalImage = document.getElementById('modal-image');
  const modalWrapper = document.getElementById('modal-wrapper');
  const modalTitle = document.getElementById('modal-title');
  const modalArtist = document.getElementById('modal-artist');
  const modalDate = document.getElementById('modal-date');
  const modalClose = document.getElementById('modal-close');
  const modalDownload = document.getElementById('modal-download');
  const modalDelete = document.getElementById('modal-delete');
  const confirmOverlay = document.getElementById('confirm-overlay');
  const confirmYes = document.getElementById('confirm-yes');
  const confirmNo = document.getElementById('confirm-no');

  let currentDrawingId = null;

  loadGallery();

  function applyTheme(theme, config) {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', theme.bg);
    root.style.setProperty('--theme-text', theme.text);
    root.style.setProperty('--theme-text-light', theme.textLight);
    root.style.setProperty('--theme-color1', theme.color1);
    root.style.setProperty('--theme-color2', theme.color2);
    root.style.setProperty('--theme-gradient', theme.gradient);

    document.body.style.background = theme.bg;
    document.body.style.color = theme.text;
    document.body.classList.add(theme.dark ? 'theme-dark' : 'theme-light');

    // Header
    const header = document.getElementById('gallery-header');
    header.style.background = 'linear-gradient(135deg, ' + theme.color1 + ', ' + theme.color2 + ')';
    header.style.boxShadow = '0 6px 24px ' + theme.color1 + '55';

    // Title
    document.getElementById('gallery-title').textContent = config.icon + ' ' + config.name;
    document.getElementById('gallery-subtitle').textContent = 'Galerie ' + config.name;

    // FAB
    const fab = document.getElementById('fab');
    fab.href = 'upload.html?univers=' + encodeURIComponent(univers);
    fab.style.background = 'linear-gradient(135deg, ' + theme.color1 + ', ' + theme.color2 + ')';
    fab.style.boxShadow = '0 6px 24px ' + theme.color1 + '66';

    // Empty state
    document.getElementById('empty-icon').textContent = config.icon;
    document.getElementById('empty-btn').href = 'upload.html?univers=' + encodeURIComponent(univers);

    // Back button
    document.getElementById('back-btn').href = 'index.html';

    // Decos
    const defaultDecos = [config.icon, '✨', '🌟', '⭐', '💫', '🎨'];
    document.querySelectorAll('.deco').forEach((d, i) => { d.textContent = defaultDecos[i] || ''; });
  }

  function loadGallery() {
    getDrawingsByUnivers(univers).then(drawings => {
      galleryGrid.innerHTML = '';

      if (drawings.length === 0) {
        emptyState.style.display = 'flex';
        galleryGrid.style.display = 'none';
        return;
      }

      emptyState.style.display = 'none';
      galleryGrid.style.display = 'grid';

      drawings.reverse().forEach(drawing => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        if (theme.dark) {
          item.style.background = 'rgba(255,255,255,0.06)';
          item.style.borderColor = theme.color1 + '44';
        }
        item.innerHTML = `
          <div class="gallery-item-image">
            <div class="${drawing.frame}">
              <img src="${drawing.image}" alt="${escapeHtml(drawing.title)}">
            </div>
          </div>
          <div class="gallery-item-info">
            <div class="gallery-item-title">${escapeHtml(drawing.title)}</div>
            <div class="gallery-item-artist">${escapeHtml(drawing.artist)}</div>
          </div>
        `;
        item.addEventListener('click', () => openModal(drawing));
        galleryGrid.appendChild(item);
      });
    });
  }

  function openModal(drawing) {
    currentDrawingId = drawing.id;
    modalImage.src = drawing.image;
    modalWrapper.className = 'preview-wrapper ' + drawing.frame;
    modalTitle.textContent = drawing.title;
    modalArtist.textContent = drawing.artist;

    const date = new Date(drawing.date);
    modalDate.textContent = date.toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    if (theme.dark) {
      document.querySelector('.modal-content').style.background = theme.bg;
      document.querySelector('.modal-content').style.borderColor = theme.color1;
    }

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    currentDrawingId = null;
  }

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeConfirm(); }
  });

  modalDownload.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = modalImage.src;
    link.download = (modalTitle.textContent || 'dessin') + '.png';
    link.click();
  });

  modalDelete.addEventListener('click', () => { confirmOverlay.classList.add('active'); });

  confirmYes.addEventListener('click', () => {
    if (currentDrawingId == null) return;
    deleteDrawing(currentDrawingId).then(() => {
      closeConfirm();
      closeModal();
      loadGallery();
      showToast('Dessin supprime !');
    });
  });

  confirmNo.addEventListener('click', closeConfirm);
  confirmOverlay.addEventListener('click', (e) => { if (e.target === confirmOverlay) closeConfirm(); });

  function closeConfirm() { confirmOverlay.classList.remove('active'); }

  function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});
