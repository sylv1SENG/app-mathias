const DB_NAME = 'app-mathias';
const DB_VERSION = 1;
const STORE_NAME = 'drawings';

// ===== IndexedDB for drawings =====

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

function saveDrawing({ image, title, artist, frame, univers, date }) {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record = {
        image,
        title: title || 'Sans titre',
        artist: artist || 'Artiste inconnu',
        frame: frame || 'frame-classique',
        univers: univers || 'dragon',
        date: date || new Date().toISOString()
      };
      const request = store.add(record);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

function getDrawingsByUnivers(univers) {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        resolve(request.result.filter(d => d.univers === univers));
      };
      request.onerror = () => reject(request.error);
    });
  });
}

function getAllDrawings() {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

function countByUnivers() {
  return getAllDrawings().then(all => {
    const counts = {};
    all.forEach(d => {
      const u = d.univers || 'dragon';
      counts[u] = (counts[u] || 0) + 1;
    });
    return counts;
  });
}

function deleteDrawing(id) {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function deleteDrawingsByUnivers(univers) {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        const toDelete = request.result.filter(d => d.univers === univers);
        toDelete.forEach(d => store.delete(d.id));
        tx.oncomplete = () => resolve();
      };
      request.onerror = () => reject(request.error);
    });
  });
}

// ===== localStorage for custom universes =====

const CUSTOM_UNIVERS_KEY = 'app-mathias-custom-univers';

function getCustomUnivers() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_UNIVERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCustomUnivers(univers) {
  const list = getCustomUnivers();
  list.push(univers);
  localStorage.setItem(CUSTOM_UNIVERS_KEY, JSON.stringify(list));
}

function deleteCustomUnivers(id) {
  const list = getCustomUnivers().filter(u => u.id !== id);
  localStorage.setItem(CUSTOM_UNIVERS_KEY, JSON.stringify(list));
}

function getCustomUniversById(id) {
  return getCustomUnivers().find(u => u.id === id) || null;
}

// ===== Built-in universes =====

const BUILTIN_UNIVERS = {
  dragon:  { id: 'dragon',  name: 'Dragons',     icon: '🐉', desc: 'Feu, ecailles et aventures !',  theme: 'fire',   builtin: true },
  pokemon: { id: 'pokemon', name: 'Pokemon',     icon: '⚡', desc: 'Attrapez-les tous !',            theme: 'yellow', builtin: true },
  marvel:  { id: 'marvel',  name: 'Super Heros', icon: '🦸', desc: 'Les heros Marvel en action',    theme: 'hero',   builtin: true },
  ninja:   { id: 'ninja',   name: 'Ninjas',      icon: '🥷', desc: 'Furtivite et puissance',        theme: 'shadow', builtin: true },
  martien: { id: 'martien', name: 'Martiens',    icon: '👽', desc: "L'espace et ses mysteres",      theme: 'alien',  builtin: true }
};

// Color themes available for custom universes
const COLOR_THEMES = {
  fire:    { label: 'Feu',      gradient: 'linear-gradient(145deg, #ff4500, #cc3700, #ff6a00)', color1: '#ff4500', color2: '#ff8c00', bg: '#1a0a00',  text: '#ffe0c0', textLight: '#c4956a', dark: true },
  yellow:  { label: 'Soleil',   gradient: 'linear-gradient(145deg, #ffcb05, #e6b800, #ff6f00)', color1: '#ffcb05', color2: '#ff6f00', bg: '#fffde7',  text: '#333',    textLight: '#666',    dark: false },
  hero:    { label: 'Heros',    gradient: 'linear-gradient(145deg, #ed1d24, #a80d12, #1a1a6e)', color1: '#ed1d24', color2: '#1a1a6e', bg: '#0d0d2b',  text: '#eee',    textLight: '#aaa',    dark: true },
  shadow:  { label: 'Ombre',    gradient: 'linear-gradient(145deg, #2d1b69, #1a1a2e, #4a2d8a)', color1: '#8a2be2', color2: '#2d1b69', bg: '#0a0a18',  text: '#d0d0e0', textLight: '#8888aa', dark: true },
  alien:   { label: 'Alien',    gradient: 'linear-gradient(145deg, #00c853, #004d1a, #00e676)', color1: '#00c853', color2: '#004d1a', bg: '#001a0a',  text: '#c0ffd0', textLight: '#70b080', dark: true },
  ocean:   { label: 'Ocean',    gradient: 'linear-gradient(145deg, #0288d1, #01579b, #4fc3f7)', color1: '#0288d1', color2: '#01579b', bg: '#001830',  text: '#c0e8ff', textLight: '#6ab0d8', dark: true },
  rose:    { label: 'Rose',     gradient: 'linear-gradient(145deg, #e91e63, #c2185b, #f48fb1)', color1: '#e91e63', color2: '#c2185b', bg: '#fff0f5',  text: '#4a2030', textLight: '#8b5070', dark: false },
  foret:   { label: 'Foret',    gradient: 'linear-gradient(145deg, #2e7d32, #1b5e20, #66bb6a)', color1: '#2e7d32', color2: '#1b5e20', bg: '#0a1a0a',  text: '#c0e8c0', textLight: '#70a870', dark: true },
  bonbon:  { label: 'Bonbon',   gradient: 'linear-gradient(145deg, #e040fb, #aa00ff, #ea80fc)', color1: '#e040fb', color2: '#aa00ff', bg: '#1a001a',  text: '#f0c0ff', textLight: '#b080c0', dark: true },
  ciel:    { label: 'Ciel',     gradient: 'linear-gradient(145deg, #4fc3f7, #81d4fa, #039be5)', color1: '#4fc3f7', color2: '#039be5', bg: '#e8f8ff',  text: '#1a3a4a', textLight: '#5a8090', dark: false }
};

function getUniversConfig(id) {
  if (BUILTIN_UNIVERS[id]) return BUILTIN_UNIVERS[id];
  return getCustomUniversById(id);
}

function getThemeForUnivers(univers) {
  const config = getUniversConfig(univers);
  if (!config) return COLOR_THEMES.fire;
  return COLOR_THEMES[config.theme] || COLOR_THEMES.fire;
}
