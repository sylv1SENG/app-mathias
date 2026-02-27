document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const univers = params.get('univers') || 'dragon';
  const config = getUniversConfig(univers);
  const theme = getThemeForUnivers(univers);

  if (!config) {
    window.location.href = 'index.html';
    return;
  }

  // Apply dynamic theme
  document.body.style.background = theme.bg;
  document.body.style.color = theme.text;
  document.body.classList.add(theme.dark ? 'theme-dark' : 'theme-light');

  const header = document.getElementById('upload-header');
  header.style.background = 'linear-gradient(135deg, ' + theme.color1 + ', ' + theme.color2 + ')';
  header.style.boxShadow = '0 6px 24px ' + theme.color1 + '55';

  document.getElementById('upload-title').textContent = config.icon + ' Nouveau dessin';
  document.getElementById('upload-subtitle').textContent = 'Ajoute un dessin ' + config.name;
  document.getElementById('back-btn').href = 'gallery.html?univers=' + encodeURIComponent(univers);

  const defaultDecos = [config.icon, '✨', '🌟', '⭐', '💫', '🎨'];
  document.querySelectorAll('.deco').forEach((d, i) => { d.textContent = defaultDecos[i] || ''; });

  // Upload area theming
  const uploadArea = document.getElementById('upload-area');
  if (theme.dark) {
    uploadArea.style.borderColor = theme.color1 + '88';
    uploadArea.style.background = 'rgba(255,255,255,0.04)';
  }

  // Input theming
  document.querySelectorAll('.form-group input').forEach(input => {
    if (theme.dark) {
      input.style.borderColor = theme.color1 + '44';
      input.style.background = 'rgba(255,255,255,0.06)';
      input.style.color = theme.text;
    }
  });

  const fileInput = document.getElementById('file-input');
  const cameraInput = document.getElementById('camera-input');
  const pickBtn = document.getElementById('pick-btn');
  const cameraBtn = document.getElementById('camera-btn');
  const previewSection = document.getElementById('preview-section');
  const previewImg = document.getElementById('preview-img');
  const previewWrapper = document.getElementById('preview-wrapper');
  const frameOptions = document.querySelectorAll('.frame-option');
  const titleInput = document.getElementById('drawing-title');
  const artistInput = document.getElementById('drawing-artist');
  const saveBtn = document.getElementById('save-btn');

  let currentImage = null;
  let currentFrame = 'frame-classique';

  pickBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
  cameraBtn.addEventListener('click', (e) => { e.stopPropagation(); cameraInput.click(); });
  uploadArea.addEventListener('click', () => fileInput.click());

  uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
  uploadArea.addEventListener('dragleave', () => { uploadArea.classList.remove('dragover'); });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  });

  fileInput.addEventListener('change', (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); });
  cameraInput.addEventListener('change', (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); });

  function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      currentImage = e.target.result;
      previewImg.src = currentImage;
      previewSection.classList.add('active');
      uploadArea.style.display = 'none';
      applyFrame(currentFrame);
    };
    reader.readAsDataURL(file);
  }

  frameOptions.forEach(option => {
    option.addEventListener('click', () => {
      frameOptions.forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      currentFrame = option.dataset.frame;
      applyFrame(currentFrame);
    });
  });

  function applyFrame(frameName) {
    previewWrapper.className = 'preview-wrapper';
    previewWrapper.classList.add(frameName);
  }

  saveBtn.addEventListener('click', () => {
    if (!currentImage) return;

    saveBtn.disabled = true;
    saveBtn.textContent = 'Enregistrement...';

    saveDrawing({
      image: currentImage,
      title: titleInput.value.trim(),
      artist: artistInput.value.trim(),
      frame: currentFrame,
      univers: univers,
      date: new Date().toISOString()
    }).then(() => {
      window.location.href = 'gallery.html?univers=' + encodeURIComponent(univers);
    }).catch(err => {
      console.error('Erreur de sauvegarde:', err);
      saveBtn.disabled = false;
      saveBtn.textContent = 'Enregistrer';
      showToast('Erreur lors de la sauvegarde');
    });
  });

  function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  const firstFrame = document.querySelector('.frame-option');
  if (firstFrame) firstFrame.classList.add('selected');
});
