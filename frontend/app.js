const API = "/api/tasks";

async function loadTasks() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Failed to load tasks");
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (err) {
    document.getElementById("task-list").innerHTML =
      `<div class="alert alert-danger">Could not load tasks. Is the server running?</div>`;
  }
}

function renderTasks(tasks) {
  const list = document.getElementById("task-list");

  if (tasks.length === 0) {
    list.innerHTML = `<p class="text-muted text-center">No tasks yet.</p>`;
    return;
  }

  list.innerHTML = tasks.map(task => `
    <div class="card mb-2 shadow-sm ${task.completed ? "task-completed" : ""}" id="task-${task.id}">
      <div class="card-body d-flex justify-content-between align-items-center">
        <div>
          <span class="task-title">${escapeHtml(task.title)}</span>
          ${task.completed
            ? `<span class="badge bg-success ms-2">Completed</span>`
            : `<span class="badge bg-secondary ms-2">Pending</span>`}
        </div>
        <div class="d-flex gap-2">
          <button
            class="btn btn-sm ${task.completed ? "btn-outline-warning" : "btn-outline-success"}"
            onclick="toggleTask(${task.id})"
          >
            ${task.completed ? "Undo" : "Done"}
          </button>
          <button
            class="btn btn-sm btn-outline-danger"
            onclick="deleteTask(${task.id})"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

async function addTask(title) {
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("Failed to add task");
    loadTasks();
  } catch (err) {
    alert("Could not add task. Please try again.");
  }
}

async function toggleTask(id) {
  try {
    const res = await fetch(`${API}/${id}/toggle`, { method: "PUT" });
    if (!res.ok) throw new Error("Failed to toggle task");
    loadTasks();
  } catch (err) {
    alert("Could not update task. Please try again.");
  }
}

async function deleteTask(id) {
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete task");
    loadTasks();
  } catch (err) {
    alert("Could not delete task. Please try again.");
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.getElementById("task-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("task-input");
  const title = input.value.trim();
  if (!title) return;
  input.value = "";
  addTask(title);
});

loadTasks();
