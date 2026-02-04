const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskTemplate = document.getElementById("taskTemplate");
const modeToggle = document.getElementById("modeToggle");

const STORAGE_KEY = "todo.tasks";
const THEME_KEY = "todo.theme";

let tasks = [];

const statusMeta = {
  pending: { label: "●", className: "pending" },
  completed: { label: "✔", className: "completed" },
  cancelled: { label: "✖", className: "cancelled" },
};

const saveTasks = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

const loadTasks = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  tasks = stored ? JSON.parse(stored) : [];
};

const saveTheme = (theme) => {
  localStorage.setItem(THEME_KEY, theme);
};

const loadTheme = () => localStorage.getItem(THEME_KEY) || "light";

const updateThemeToggle = (theme) => {
  const icon = modeToggle.querySelector(".mode-toggle__icon");
  const text = modeToggle.querySelector(".mode-toggle__text");
  if (theme === "dark") {
    icon.textContent = "☀️";
    text.textContent = "Light mode";
  } else {
    icon.textContent = "🌙";
    text.textContent = "Dark mode";
  }
};

const setTheme = (theme) => {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  updateThemeToggle(theme);
  saveTheme(theme);
};

const renderTasks = () => {
  taskList.innerHTML = "";
  if (tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No tasks yet. Add your first one above.";
    taskList.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    const clone = taskTemplate.content.cloneNode(true);
    const taskEl = clone.querySelector(".task");
    const text = clone.querySelector(".task__text");
    const status = clone.querySelector(".task__status");
    const completeBtn = clone.querySelector(".complete");
    const cancelBtn = clone.querySelector(".cancel");
    const undoBtn = clone.querySelector(".undo");

    text.textContent = task.title;

    if (task.status !== "pending") {
      taskEl.classList.add(task.status);
    }

    status.textContent = statusMeta[task.status].label;

    completeBtn.addEventListener("click", () => updateTask(task.id, "completed"));
    cancelBtn.addEventListener("click", () => updateTask(task.id, "cancelled"));
    undoBtn.addEventListener("click", () => updateTask(task.id, "pending"));

    taskList.appendChild(clone);
  });
};

const addTask = (title) => {
  const trimmed = title.trim();
  if (!trimmed) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title: trimmed,
    status: "pending",
  });

  saveTasks();
  renderTasks();
};

const updateTask = (id, status) => {
  tasks = tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          status,
        }
      : task
  );
  saveTasks();
  renderTasks();
};

const init = () => {
  loadTasks();
  renderTasks();
  setTheme(loadTheme());
};

modeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  setTheme(isDark ? "light" : "dark");
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

init();
