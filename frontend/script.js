const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentTaskId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (token) {
    showAppSection();
    loadAll();
  }
});

// ─── Auth ───

async function register() {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    document.getElementById('auth-message').textContent = data.message || data.error;
  } catch (err) {
    document.getElementById('auth-message').textContent = 'Error: ' + err.message;
  }
}

async function login() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.token) {
      token = data.token;
      localStorage.setItem('token', token);
      document.getElementById('user-name').textContent = data.user.name;
      showAppSection();
      loadAll();
    } else {
      document.getElementById('auth-message').textContent = data.error;
    }
  } catch (err) {
    document.getElementById('auth-message').textContent = 'Error: ' + err.message;
  }
}

function logout() {
  token = null;
  localStorage.removeItem('token');
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('app-section').classList.add('hidden');
  closeModal();
}

function showAppSection() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('app-section').classList.remove('hidden');
}

// ─── Tabs ───

function switchTab(tabId) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
  document.querySelector(`.tab[data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(tabId).classList.remove('hidden');
}

// ─── Load All Data ───

async function loadAll() {
  await Promise.all([
    loadTasks(),
    loadProjects(),
    loadCategories(),
    loadTags(),
    loadProjectOptions(),
    loadCategoryOptions(),
    loadTagOptions()
  ]);
}

// ─── Tasks ───

async function loadTasks() {
  if (!token) return;
  const status = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;
  const project_id = document.getElementById('filter-project').value;
  const category_id = document.getElementById('filter-category').value;

  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  if (project_id) params.set('project_id', project_id);
  if (category_id) params.set('category_id', category_id);
  const qs = params.toString();

  try {
    const res = await fetch(`${API_URL}/tasks${qs ? '?' + qs : ''}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) return console.error('Failed to load tasks:', data.error);
    const tasks = data;
    const list = document.getElementById('tasks-list');
    list.innerHTML = '';

    if (!tasks.length) {
      list.innerHTML = '<p style="color:#999;padding:10px;">No tasks found.</p>';
      return;
    }

    tasks.forEach(task => {
      const div = document.createElement('div');
      div.className = 'task-item';
      div.onclick = () => openTaskModal(task.id);

      const tagsHtml = (task.tags || []).map(t =>
        `<span class="tag-chip" style="background:${t.color || '#28a745'}">${t.name}</span>`
      ).join('');

      div.innerHTML = `
        <div class="task-header">
          <span class="task-title">${esc(task.title)}</span>
          <span class="badge badge-${task.status}">${task.status.replace('_', ' ')}</span>
        </div>
        <div class="task-meta">
          <span class="badge badge-${task.priority || 'medium'}">${task.priority || 'medium'}</span>
          ${task.due_date ? `<span style="font-size:12px;color:#888;">Due: ${task.due_date}</span>` : ''}
          ${tagsHtml}
        </div>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
}

async function createTask() {
  const title = document.getElementById('task-title').value;
  const description = document.getElementById('task-desc').value;
  const priority = document.getElementById('task-priority').value;
  const due_date = document.getElementById('task-due').value || null;
  const project_id = document.getElementById('task-project').value || null;
  const category_id = document.getElementById('task-category').value || null;
  const tagSelect = document.getElementById('task-tags');
  const tags = Array.from(tagSelect.selectedOptions).map(o => Number(o.value));

  if (!title) return alert('Title is required');

  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, description, priority, due_date, project_id, category_id, tags })
    });
    const data = await res.json();
    if (!res.ok) return alert('Error: ' + (data.error || 'Unknown error'));
    document.getElementById('task-title').value = '';
    document.getElementById('task-desc').value = '';
    document.getElementById('task-due').value = '';
    loadTasks();
  } catch (err) {
    console.error(err);
  }
}

async function updateTaskStatus(id, status) {
  try {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (!res.ok) { const d = await res.json(); return alert('Error: ' + (d.error || 'Update failed')); }
    loadTasks();
    if (currentTaskId === id) openTaskModal(id);
  } catch (err) {
    console.error(err);
  }
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) { const d = await res.json(); return alert('Error: ' + (d.error || 'Delete failed')); }
    closeModal();
    loadTasks();
  } catch (err) {
    console.error(err);
  }
}

// ─── Filters ───

function applyFilters() { loadTasks(); }
function resetFilters() {
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-priority').value = '';
  document.getElementById('filter-project').value = '';
  document.getElementById('filter-category').value = '';
  loadTasks();
}

// ─── Projects ───

async function loadProjects() {
  try {
    const res = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    const list = document.getElementById('projects-list');
    list.innerHTML = '';
    data.forEach(p => {
      const div = document.createElement('div');
      div.className = 'proj-item';
      div.innerHTML = `
        <span><span class="color-dot" style="background:${p.color}"></span><strong>${esc(p.name)}</strong> (${p.task_count || 0} tasks)${p.description ? '<br><small>' + esc(p.description) + '</small>' : ''}</span>
        <button class="btn-sm" onclick="deleteProject(${p.id})">Delete</button>
      `;
      list.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function createProject() {
  const name = document.getElementById('project-name').value;
  const description = document.getElementById('project-desc').value;
  const color = document.getElementById('project-color').value;
  if (!name) return alert('Project name is required');
  try {
    await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, description, color })
    });
    document.getElementById('project-name').value = '';
    document.getElementById('project-desc').value = '';
    loadProjects();
    loadProjectOptions();
  } catch (err) { console.error(err); }
}

async function deleteProject(id) {
  if (!confirm('Delete this project? Tasks will lose their project reference.')) return;
  try {
    await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadProjects();
    loadProjectOptions();
    loadTasks();
  } catch (err) { console.error(err); }
}

// ─── Categories ───

async function loadCategories() {
  try {
    const res = await fetch(`${API_URL}/categories`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    const list = document.getElementById('categories-list');
    list.innerHTML = '';
    data.forEach(c => {
      const div = document.createElement('div');
      div.className = 'cat-item';
      div.innerHTML = `
        <span><span class="color-dot" style="background:${c.color}"></span><strong>${esc(c.name)}</strong> (${c.task_count || 0} tasks)</span>
        <button class="btn-sm" onclick="deleteCategory(${c.id})">Delete</button>
      `;
      list.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function createCategory() {
  const name = document.getElementById('category-name').value;
  const color = document.getElementById('category-color').value;
  if (!name) return alert('Category name is required');
  try {
    await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, color })
    });
    document.getElementById('category-name').value = '';
    loadCategories();
    loadCategoryOptions();
  } catch (err) { console.error(err); }
}

async function deleteCategory(id) {
  if (!confirm('Delete this category?')) return;
  try {
    await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadCategories();
    loadCategoryOptions();
    loadTasks();
  } catch (err) { console.error(err); }
}

// ─── Tags ───

async function loadTags() {
  try {
    const res = await fetch(`${API_URL}/tags`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    const list = document.getElementById('tags-list');
    list.innerHTML = '';
    data.forEach(t => {
      const div = document.createElement('div');
      div.className = 'tag-item';
      div.innerHTML = `
        <span><span class="color-dot" style="background:${t.color}"></span>${esc(t.name)}</span>
        <button class="btn-sm" onclick="deleteTag(${t.id})">Delete</button>
      `;
      list.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function createTag() {
  const name = document.getElementById('tag-name').value;
  const color = document.getElementById('tag-color').value;
  if (!name) return alert('Tag name is required');
  try {
    await fetch(`${API_URL}/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, color })
    });
    document.getElementById('tag-name').value = '';
    loadTags();
    loadTagOptions();
  } catch (err) { console.error(err); }
}

async function deleteTag(id) {
  if (!confirm('Delete this tag?')) return;
  try {
    await fetch(`${API_URL}/tags/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadTags();
    loadTagOptions();
    loadTasks();
  } catch (err) { console.error(err); }
}

// ─── Select Option Loaders ───

async function loadProjectOptions() {
  try {
    const res = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    for (const id of ['filter-project', 'task-project']) {
      const sel = document.getElementById(id);
      sel.innerHTML = '<option value="">' + (id === 'filter-project' ? 'All projects' : 'No project') + '</option>';
      data.forEach(p => {
        const o = document.createElement('option');
        o.value = p.id; o.textContent = p.name;
        sel.appendChild(o);
      });
    }
  } catch (err) { console.error(err); }
}

async function loadCategoryOptions() {
  try {
    const res = await fetch(`${API_URL}/categories`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    for (const id of ['filter-category', 'task-category']) {
      const sel = document.getElementById(id);
      sel.innerHTML = '<option value="">' + (id === 'filter-category' ? 'All categories' : 'No category') + '</option>';
      data.forEach(c => {
        const o = document.createElement('option');
        o.value = c.id; o.textContent = c.name;
        sel.appendChild(o);
      });
    }
  } catch (err) { console.error(err); }
}

async function loadTagOptions() {
  try {
    const res = await fetch(`${API_URL}/tags`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) return;
    const sel = document.getElementById('task-tags');
    sel.innerHTML = '';
    data.forEach(t => {
      const o = document.createElement('option');
      o.value = t.id; o.textContent = t.name;
      sel.appendChild(o);
    });
  } catch (err) { console.error(err); }
}

// ─── Task Detail Modal ───

async function openTaskModal(taskId) {
  currentTaskId = taskId;
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const task = await res.json();

    document.getElementById('modal-task-title').textContent = task.title;
    document.getElementById('modal-task-desc').textContent = task.description || 'No description';
    document.getElementById('modal-task-status').textContent = task.status.replace('_', ' ');
    document.getElementById('modal-task-priority').textContent = task.priority || 'medium';
    document.getElementById('modal-task-due').textContent = task.due_date || 'Not set';

    const tagsHtml = (task.tags || []).map(t =>
      `<span class="tag-chip" style="background:${t.color || '#28a745'}">${t.name}</span>`
    ).join('');
    document.getElementById('modal-task-tags').innerHTML = tagsHtml || 'None';

    document.getElementById('task-modal').classList.remove('hidden');
    loadSubtasks(taskId);
    loadComments(taskId);
  } catch (err) {
    console.error(err);
  }
}

function closeModal() {
  currentTaskId = null;
  document.getElementById('task-modal').classList.add('hidden');
}

// ─── Subtasks ───

async function loadSubtasks(taskId) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}/subtasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const subtasks = await res.json();
    const container = document.getElementById('modal-subtasks');
    container.innerHTML = '';

    if (!subtasks.length) {
      container.innerHTML = '<p style="color:#999;">No subtasks.</p>';
      return;
    }

    subtasks.forEach(s => {
      const div = document.createElement('div');
      div.className = 'subtask-row' + (s.is_completed ? ' done' : '');
      div.innerHTML = `
        <input type="checkbox" ${s.is_completed ? 'checked' : ''} onchange="toggleSubtask(${taskId}, ${s.id})">
        <span class="subtask-title">${esc(s.title)}</span>
        <button class="btn-sm" onclick="deleteSubtask(${taskId}, ${s.id})" style="margin-left:auto;">&times;</button>
      `;
      container.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function addSubtask() {
  const title = document.getElementById('subtask-input').value;
  if (!title) return;
  try {
    await fetch(`${API_URL}/tasks/${currentTaskId}/subtasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title })
    });
    document.getElementById('subtask-input').value = '';
    loadSubtasks(currentTaskId);
  } catch (err) { console.error(err); }
}

async function toggleSubtask(taskId, subtaskId) {
  try {
    await fetch(`${API_URL}/tasks/${taskId}/subtasks/${subtaskId}/toggle`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadSubtasks(taskId);
  } catch (err) { console.error(err); }
}

async function deleteSubtask(taskId, subtaskId) {
  try {
    await fetch(`${API_URL}/tasks/${taskId}/subtasks/${subtaskId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadSubtasks(taskId);
  } catch (err) { console.error(err); }
}

// ─── Comments ───

async function loadComments(taskId) {
  try {
    const res = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const comments = await res.json();
    const container = document.getElementById('modal-comments');
    container.innerHTML = '';

    if (!comments.length) {
      container.innerHTML = '<p style="color:#999;">No comments yet.</p>';
      return;
    }

    comments.forEach(c => {
      const div = document.createElement('div');
      div.className = 'comment-item';
      div.innerHTML = `
        <div>
          <span class="comment-author">${esc(c.user_name)}</span>
          <span class="comment-time">${new Date(c.created_at).toLocaleString()}</span>
        </div>
        <p style="margin-top:4px;">${esc(c.content)}</p>
      `;
      container.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function addComment() {
  const content = document.getElementById('comment-input').value;
  if (!content) return;
  try {
    await fetch(`${API_URL}/tasks/${currentTaskId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ content })
    });
    document.getElementById('comment-input').value = '';
    loadComments(currentTaskId);
  } catch (err) { console.error(err); }
}

// ─── Utility ───

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
