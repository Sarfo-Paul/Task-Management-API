const API_URL = 'http://localhost:5000/api';
let currentMode = 'login'; // login or register
let token = localStorage.getItem('token');

// DOM Elements
const authView = document.getElementById('auth-view');
const appView = document.getElementById('app-view');
const authForm = document.getElementById('auth-form');
const taskForm = document.getElementById('task-form');

// Initialize
document.getElementById('tab-login').addEventListener('click', () => switchAuthTab('login'));
document.getElementById('tab-register').addEventListener('click', () => switchAuthTab('register'));
document.getElementById('btn-logout').addEventListener('click', logout);

if (token) {
    fetchUser();
} else {
    showAuth();
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function switchAuthTab(mode) {
    currentMode = mode;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${mode}`).classList.add('active');
    
    if (mode === 'register') {
        document.getElementById('name-group').classList.remove('hidden');
        document.getElementById('auth-submit').innerText = 'Create Account';
        document.getElementById('name').required = true;
    } else {
        document.getElementById('name-group').classList.add('hidden');
        document.getElementById('auth-submit').innerText = 'Continue';
        document.getElementById('name').required = false;
    }
}

function showApp() {
    authView.classList.add('hidden');
    appView.classList.remove('hidden');
    fetchTasks();
}

function showAuth() {
    authView.classList.remove('hidden');
    appView.classList.add('hidden');
}

function logout() {
    localStorage.removeItem('token');
    token = null;
    showAuth();
}

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value;

    const endpoint = currentMode === 'login' ? '/auth/login' : '/auth/register';
    const body = currentMode === 'login' ? { email, password } : { name, email, password };

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        
        if (data.status === 'success') {
            token = data.data.token;
            localStorage.setItem('token', token);
            document.getElementById('user-greeting').innerText = `Hello, ${data.data.user.name}`;
            showToast('Authentication successful!');
            showApp();
        } else {
            let errorMsg = data.message;
            if (typeof errorMsg === 'object') {
                errorMsg = 'Invalid inputs: Please ensure your password is at least 6 characters.';
            }
            showToast(errorMsg || 'Authentication failed');
        }
    } catch (err) {
        showToast('Network error');
    }
});

async function fetchUser() {
    try {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.status === 'success') {
            document.getElementById('user-greeting').innerText = `Hello, ${data.data.name}`;
            showApp();
        } else {
            logout();
        }
    } catch (err) {
        logout();
    }
}

async function fetchTasks() {
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.status === 'success') {
            renderTasks(data.data);
        }
    } catch (err) {
        showToast('Failed to fetch tasks');
    }
}

taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;
    const priority = document.getElementById('task-priority').value;

    try {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description, priority })
        });
        if (res.ok) {
            showToast('Task created!');
            taskForm.reset();
            fetchTasks();
        }
    } catch (err) {
        showToast('Error creating task');
    }
});

async function updateTaskStatus(id, newStatus) {
    try {
        const res = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        if (res.ok) {
            fetchTasks();
        } else {
            const err = await res.json();
            showToast('Failed to update: ' + (err.message || res.statusText));
        }
    } catch (err) {
        showToast('Network error during update');
    }
}

async function deleteTask(id) {
    try {
        const res = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            showToast('Task deleted');
            fetchTasks();
        } else {
            const err = await res.json();
            showToast('Failed to delete: ' + (err.message || res.statusText));
        }
    } catch (err) {
        showToast('Network error during delete');
    }
}

// Event Delegation for action buttons
document.addEventListener('click', (e) => {
    if (e.target.matches('[data-action="update-status"]')) {
        const id = e.target.dataset.id;
        const status = e.target.dataset.status;
        updateTaskStatus(id, status);
    }
    if (e.target.matches('[data-action="delete-task"]')) {
        const id = e.target.dataset.id;
        deleteTask(id);
    }
});

function renderTasks(tasks) {
    const cols = {
        'TODO': document.querySelector('#todo-col .task-list'),
        'IN_PROGRESS': document.querySelector('#inprog-col .task-list'),
        'DONE': document.querySelector('#done-col .task-list')
    };

    Object.values(cols).forEach(col => col.innerHTML = '');
    
    const counts = { 'TODO': 0, 'IN_PROGRESS': 0, 'DONE': 0 };

    tasks.forEach(task => {
        counts[task.status] += 1;
        
        const card = document.createElement('div');
        card.className = 'task-card';
        card.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.title}</div>
            </div>
            <div class="task-desc">${task.description || ''}</div>
            <div class="task-badges">
                <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
            </div>
            <div class="task-actions">
                ${task.status !== 'TODO' ? `<button class="action-btn" data-action="update-status" data-id="${task.id}" data-status="TODO">« To Do</button>` : '<span></span>'}
                ${task.status === 'TODO' ? `<button class="action-btn" data-action="update-status" data-id="${task.id}" data-status="IN_PROGRESS">In Progress »</button>` : ''}
                ${task.status === 'IN_PROGRESS' ? `<button class="action-btn" data-action="update-status" data-id="${task.id}" data-status="DONE">Done »</button>` : ''}
                ${task.status === 'DONE' ? `<span></span>` : ''}
                <button class="action-btn delete-btn" data-action="delete-task" data-id="${task.id}">Delete</button>
            </div>
        `;
        cols[task.status].appendChild(card);
    });

    document.querySelector('#todo-col .count').innerText = counts['TODO'];
    document.querySelector('#inprog-col .count').innerText = counts['IN_PROGRESS'];
    document.querySelector('#done-col .count').innerText = counts['DONE'];
}
