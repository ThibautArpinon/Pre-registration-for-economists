const folderMode = globalThis.location?.protocol === 'http:' && globalThis.location?.hostname === '127.0.0.1';
const journalKey = storageKey + ':pending-disk-writes';
const selectedKey = storageKey + ':selected';
const pendingWrites = new Map();
const editorToken = folderMode ? loadEditorToken() : '';

function loadEditorToken() {
  const match = /^#editor=([A-Za-z0-9_-]{43})$/.exec(globalThis.location.hash ?? '');
  const key = storageKey + ':editor-session';
  try {
    if (match) globalThis.sessionStorage.setItem(key, match[1]);
    return match?.[1] ?? globalThis.sessionStorage.getItem(key) ?? '';
  } catch {
    return match?.[1] ?? '';
  } finally {
    if (match) globalThis.history?.replaceState(null, '', globalThis.location.pathname + globalThis.location.search);
  }
}

let projectDirectory = '';
let saveTimer;
let writeInProgress;
let hasRecoveryCopy = true;

function updateSaveStatus(label, failed = false) {
  const status = document.querySelector('#save-status');
  if (failed) status.setAttribute('data-error', '');
  else status.removeAttribute('data-error');
  if (status.lastElementChild.textContent !== label) status.lastElementChild.textContent = label;
}

function readBrowserProjects() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (saved?.version === version && Array.isArray(saved.projects) && saved.projects.length) {
      return {version, active: saved.active, projects: saved.projects.map(normalizeProject)};
    }
  } catch {
    // A portable backup can be imported when browser storage is unavailable.
  }
  const first = createProject();
  return {version, active: first.id, projects: [first]};
}

async function readFolderProjects() {
  const response = await fetch('/api/projects?template=' + encodeURIComponent(TEMPLATE.id), {headers: {'X-Preregistration-Token': editorToken}});
  if (!response.ok) throw new Error('The local project directory could not be opened.');
  const data = await response.json();
  projectDirectory = data.directory;
  const projects = new Map(data.projects.map(normalizeProject).map(item => [item.id, item]));
  let active = '';
  try {
    active = localStorage.getItem(selectedKey);
    const recovery = JSON.parse(localStorage.getItem(journalKey) ?? '[]');
    if (Array.isArray(recovery)) {
      for (const project of recovery.map(normalizeProject)) {
        const stored = projects.get(project.id);
        if (!stored || project.updatedAt >= stored.updatedAt) {
          projects.set(project.id, project);
          pendingWrites.set(project.id, project);
        }
      }
    }
  } catch {
    // The project files remain the authoritative copy.
  }
  if (projects.size === 0) {
    const first = createProject();
    projects.set(first.id, first);
  }
  const ordered = [...projects.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return {version, active: projects.has(active) ? active : ordered[0].id, projects: ordered};
}

function recordPending() {
  try {
    if (pendingWrites.size) localStorage.setItem(journalKey, JSON.stringify([...pendingWrites.values()]));
    else localStorage.removeItem(journalKey);
    hasRecoveryCopy = true;
  } catch {
    hasRecoveryCopy = false;
  }
}

function sendProject(snapshot, keepalive = false) {
  return fetch('/api/projects/' + encodeURIComponent(snapshot.id), {
    method: 'PUT',
    headers: {'Content-Type': 'application/json', 'X-Preregistration-Token': editorToken},
    body: JSON.stringify({template: TEMPLATE, project: snapshot}), keepalive,
  });
}

async function writePending() {
  clearTimeout(saveTimer);
  if (writeInProgress) return writeInProgress;
  const write = async () => {
    const failures = new Map();
    while (true) {
      const next = [...pendingWrites].find(([id]) => !failures.has(id));
      if (!next) break;
      const [id, snapshot] = next;
      try {
        const response = await sendProject(snapshot);
        if (!response.ok) {
          const {error} = await response.json();
          throw new Error(error || 'The draft could not be saved.');
        }
        if (pendingWrites.get(id) === snapshot) pendingWrites.delete(id);
        recordPending();
      } catch (error) {
        failures.set(id, error.message);
      }
    }
    if (failures.size) {
      updateSaveStatus('Could not save one or more projects', true);
      return failures.values().next().value;
    }
    updateSaveStatus('Saved to project folder');
    return true;
  };
  writeInProgress = write();
  try {
    return await writeInProgress;
  } finally {
    writeInProgress = null;
  }
}

function saveFolderProject(project, active, manual) {
  pendingWrites.set(project.id, structuredClone(project));
  try { localStorage.setItem(selectedKey, active); } catch { /* Selection is optional. */ }
  recordPending();
  updateSaveStatus('Saving to project folder…');
  clearTimeout(saveTimer);
  if (manual) return writePending();
  saveTimer = setTimeout(() => { void writePending(); }, 350);
}

if (folderMode) {
  addEventListener('pagehide', () => {
    for (const snapshot of pendingWrites.values()) {
      if (new Blob([JSON.stringify(snapshot)]).size <= 60_000) {
        void sendProject(snapshot, true).catch(() => {});
      }
    }
  });
  addEventListener('beforeunload', event => {
    if (pendingWrites.size && !hasRecoveryCopy) event.preventDefault();
  });
}
