const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        showTasksSection();
        loadTasks();
    }
});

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
        document.getElementById('auth-message').textContent = data.message;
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
            showTasksSection();
            loadTasks();
        }
    } catch (err) {
        document.getElementById('auth-message').textContent = 'Error: ' + err.message;
    }
}

function logout() {
    token = null;
    localStorage.removeItem('token');
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('task-section').classList.add('hidden');
}

function showTasksSection() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('task-section').classList.remove('hidden');
}

async function createTask() {
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;

    try {
        await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description })
        });
        document.getElementById('task-title').value = '';
        document.getElementById('task-desc').value = '';
        loadTasks();
    } catch (err) {
        console.error(err);
    }
}

async function loadTasks() {
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const tasks = await res.json();
        
        const list = document.getElementById('tasks-list');
        list.innerHTML = '';
        
        tasks.forEach(task => {
            const div = document.createElement('div');
            div.className = 'task-item';
            div.innerHTML = `
                <strong>${task.title}</strong>
                <p>${task.description || ''}</p>
                <span>Status: ${task.status}</span>
                <div class="task-actions">
                    <button onclick="updateTask(${task.id}, '${task.status === 'completed' ? 'pending' : 'completed'}')">Toggle Status</button>
                    <button onclick="deleteTask(${task.id})">Delete</button>
                </div>
            `;
            list.appendChild(div);
        });
    } catch (err) {
        console.error(err);
    }
}

async function updateTask(id, status) {
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        loadTasks();
    } catch (err) {
        console.error(err);
    }
}

async function deleteTask(id) {
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        loadTasks();
    } catch (err) {
        console.error(err);
    }
}