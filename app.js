// Postdana - Post & Project management
// Data stored in localStorage

const STORAGE_KEY_POSTS = 'postdana_posts';
const STORAGE_KEY_PROJECTS = 'postdana_projects';

// --- State ---
let posts = [];
let projects = [];

// --- DOM refs ---
const postForm = document.getElementById('postForm');
const postTitleInput = document.getElementById('postTitle');
const postProjectSelect = document.getElementById('postProject');
const postContentTextarea = document.getElementById('postContent');
const postList = document.getElementById('postList');
const emptyMessage = document.getElementById('emptyMessage');
const filterProjectSelect = document.getElementById('filterProject');
const addProjectBtn = document.getElementById('addProjectBtn');
const projectModal = document.getElementById('projectModal');
const newProjectNameInput = document.getElementById('newProjectName');
const saveProjectBtn = document.getElementById('saveProjectBtn');
const cancelProjectBtn = document.getElementById('cancelProjectBtn');

// --- Persistence helpers ---
function loadData() {
  try {
    posts = JSON.parse(localStorage.getItem(STORAGE_KEY_POSTS) || '[]');
    projects = JSON.parse(localStorage.getItem(STORAGE_KEY_PROJECTS) || '[]');
  } catch {
    posts = [];
    projects = [];
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
}

function saveProjects() {
  localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
}

// --- ID generator ---
function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback: timestamp + random suffix
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

// --- Rendering ---
function renderProjectOptions(selectEl, includeEmpty = true) {
  const currentValue = selectEl.value;
  selectEl.innerHTML = '';
  if (includeEmpty) {
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = selectEl === filterProjectSelect ? '전체' : '-- 프로젝트 선택 (선택사항) --';
    selectEl.appendChild(emptyOpt);
  }
  projects.forEach((proj) => {
    const opt = document.createElement('option');
    opt.value = proj.id;
    opt.textContent = proj.name;
    selectEl.appendChild(opt);
  });
  // Restore selection if it still exists
  if (currentValue && [...selectEl.options].some((o) => o.value === currentValue)) {
    selectEl.value = currentValue;
  }
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getProjectName(projectId) {
  if (!projectId) return null;
  const proj = projects.find((p) => p.id === projectId);
  return proj ? proj.name : null;
}

function renderPosts() {
  const filterValue = filterProjectSelect.value;
  const filtered = filterValue
    ? posts.filter((p) => p.projectId === filterValue)
    : posts;

  postList.innerHTML = '';

  if (filtered.length === 0) {
    emptyMessage.style.display = 'block';
    return;
  }
  emptyMessage.style.display = 'none';

  // Show newest first
  for (let i = filtered.length - 1; i >= 0; i--) {
    const post = filtered[i];
    const li = document.createElement('li');
    li.className = 'post-item';
    li.dataset.id = post.id;

    const projName = getProjectName(post.projectId);
    const projBadge = projName
      ? `<span class="project-badge">${escapeHtml(projName)}</span>`
      : '';

    li.innerHTML = `
      <div class="post-item-header">
        <span class="post-item-title">${escapeHtml(post.title)}</span>
        <button class="post-item-delete" data-id="${escapeHtml(post.id)}" title="삭제">✕</button>
      </div>
      <div class="post-item-meta">${projBadge}${formatDate(post.createdAt)}</div>
      <div class="post-item-content">${escapeHtml(post.content)}</div>
    `;
    postList.appendChild(li);
  }
}

// --- Event handlers ---
postForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = postTitleInput.value.trim();
  const content = postContentTextarea.value.trim();
  const projectId = postProjectSelect.value || null;

  if (!title || !content) return;

  const post = {
    id: generateId(),
    title,
    content,
    projectId,
    createdAt: new Date().toISOString(),
  };

  posts.push(post);
  savePosts();
  renderPosts();

  postTitleInput.value = '';
  postContentTextarea.value = '';
  postProjectSelect.value = '';
  postTitleInput.focus();
});

postList.addEventListener('click', (e) => {
  const deleteBtn = e.target.closest('.post-item-delete');
  if (!deleteBtn) return;
  const id = deleteBtn.dataset.id;
  if (confirm('이 포스트를 삭제하시겠습니까?')) {
    posts = posts.filter((p) => p.id !== id);
    savePosts();
    renderPosts();
  }
});

filterProjectSelect.addEventListener('change', renderPosts);

addProjectBtn.addEventListener('click', () => {
  newProjectNameInput.value = '';
  projectModal.classList.remove('hidden');
  newProjectNameInput.focus();
});

function saveProject() {
  const name = newProjectNameInput.value.trim();
  if (!name) {
    newProjectNameInput.focus();
    return;
  }
  const project = { id: generateId(), name };
  projects.push(project);
  saveProjects();
  renderProjectOptions(postProjectSelect);
  renderProjectOptions(filterProjectSelect);
  postProjectSelect.value = project.id;
  projectModal.classList.add('hidden');
}

function closeProjectModal() {
  projectModal.classList.add('hidden');
}

saveProjectBtn.addEventListener('click', saveProject);

cancelProjectBtn.addEventListener('click', closeProjectModal);

projectModal.addEventListener('click', (e) => {
  if (e.target === projectModal) {
    closeProjectModal();
  }
});

newProjectNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveProject();
  if (e.key === 'Escape') closeProjectModal();
});

// --- Init ---
loadData();
renderProjectOptions(postProjectSelect);
renderProjectOptions(filterProjectSelect);
renderPosts();
