const taskForm = document.getElementById('taskForm');
const titleInput = document.getElementById('taskTitle');
const priorityInput = document.getElementById('taskPriority');
const taskList = document.getElementById('taskList');
const statusBanner = document.getElementById('statusBanner');

function showMessage(text, type = 'info') {
  statusBanner.innerHTML = `<div class="alert alert-${type} py-2">${text}</div>`;
}

function renderTaskList(tasks) {
  if (!tasks.length) {
    taskList.innerHTML = '<p class="text-muted mb-0">No items yet. Add one above.</p>';
    return;
  }

  taskList.innerHTML = tasks
    .map(
      (item) => `
      <div class="border rounded p-3 mb-2 bg-white d-flex justify-content-between align-items-center gap-2">
        <div>
          <span class="fw-semibold ${item.completed ? 'text-decoration-line-through text-muted' : ''}">
            ${item.title}
          </span>
          <span class="badge text-bg-secondary ms-2">${item.priority}</span>
        </div>
        <div class="d-flex gap-2">
          <button
            class="btn btn-sm btn-outline-success"
            onclick="toggleTask(${item.id}, ${!item.completed})"
          >
            ${item.completed ? 'Undo' : 'Done'}
          </button>
          <button
            class="btn btn-sm btn-outline-danger"
            onclick="deleteTask(${item.id})"
          >
            Delete
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

async function loadTasks() {
  const res = await fetch('/api/tasks');
  const data = await res.json();
  if (data.ok) {
    renderTaskList(data.tasks);
  }
}

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: titleInput.value,
      priority: priorityInput.value
    })
  });
  const data = await res.json();

  if (!res.ok) {
    showMessage(data.error || 'Could not create item.', 'danger');
    return;
  }

  titleInput.value = '';
  showMessage('Item created via POST /api/tasks.', 'success');
  renderTaskList(data.tasks);
});

async function toggleTask(id, completed) {
  const res = await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed })
  });
  const data = await res.json();
  if (res.ok) {
    showMessage('Item updated via PUT /api/tasks/:id.', 'info');
    renderTaskList(data.tasks);
  }
}

async function deleteTask(id) {
  const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (res.ok) {
    showMessage('Item removed via DELETE /api/tasks/:id.', 'warning');
    renderTaskList(data.tasks);
  }
}

loadTasks();