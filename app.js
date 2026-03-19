const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompleted');

const tags = [
    { name: 'bug', color: '#f85149' },
    { name: '功能', color: '#58a6ff' },
    { name: '优化', color: '#3fb950' }
];

let selectedTag = '需求';
let tasks = [];

function updateCount() {
    const count = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${count} 个任务`;
}

function renderTasks() {
    if (tasks.length === 0) {
        taskList.innerHTML = '<li class="empty-state">暂无任务，添加一个吧~</li>';
        return;
    }

    taskList.innerHTML = tasks.map((task, index) => {
        const createdTime = formatTime(new Date(task.createdTime));
        const completedTime = task.completedTime ? formatTime(new Date(task.completedTime)) : '';
        const tagInfo = tags.find(t => t.name === task.tag) || tags[1];
        return `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-index="${index}">
            <div class="task-content">
                <div class="task-header">
                    <span class="task-tag" style="background: ${tagInfo.color}20; color: ${tagInfo.color}; border: 1px solid ${tagInfo.color}40;">${task.tag}</span>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <div class="task-meta">
                    <span class="task-time">创建: ${createdTime}</span>
                    ${completedTime ? `<span class="task-time completed-time">完成: ${completedTime}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                ${task.completed
                    ? `<button class="undo-btn" onclick="toggleTask(${index})">取消完成</button>`
                    : `<button class="complete-btn" onclick="toggleTask(${index})">完成</button>`
                }
                <button class="delete-btn" onclick="deleteTask(${index})">删除</button>
            </div>
        </li>
    `}).join('');

    updateCount();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}`;
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }

    tasks.unshift({
        text,
        tag: selectedTag,
        completed: false,
        createdTime: new Date().toISOString()
    });
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    if (tasks[index].completed) {
        tasks[index].completedTime = new Date().toISOString();
    } else {
        delete tasks[index].completedTime;
    }
    saveTasks();
    renderTasks();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem('todoTasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
    renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
clearCompletedBtn.addEventListener('click', clearCompleted);

document.querySelectorAll('.tag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTag = btn.dataset.tag;
    });
});

loadTasks();
