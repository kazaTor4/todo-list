const storageKey = "todo-list.tasks.v1";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskCount = document.querySelector("#task-count");
const progress = document.querySelector("#progress");
const errorMessage = document.querySelector("#error");

let tasks = [];

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = !message;
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(task => task && typeof task.id === "string" &&
      typeof task.title === "string" && typeof task.completed === "boolean");
  } catch {
    showError("Не удалось загрузить задачи из этого браузера.");
    return [];
  }
}

function saveTasks(nextTasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(nextTasks));
  } catch {
    showError("Не удалось сохранить изменения в этом браузере.");
    return false;
  }

  tasks = nextTasks;
  showError("");
  return true;
}

function updateSummary() {
  const completed = tasks.filter(task => task.completed).length;
  taskCount.textContent = `Выполнено ${completed} из ${tasks.length}`;
  progress.max = tasks.length || 1;
  progress.value = completed;
  list.hidden = tasks.length === 0;
  emptyState.hidden = tasks.length !== 0;
}

function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = "task";

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;

  const title = document.createElement("span");
  title.textContent = task.title;
  label.append(checkbox, title);

  checkbox.addEventListener("change", () => {
    const nextTasks = tasks.map(item => item.id === task.id
      ? { ...item, completed: checkbox.checked }
      : item);

    if (saveTasks(nextTasks)) {
      updateSummary();
    } else {
      checkbox.checked = !checkbox.checked;
    }
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete-button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Удалить задачу «${task.title}»`);

  remove.addEventListener("click", () => {
    if (!saveTasks(tasks.filter(item => item.id !== task.id))) return;

    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    row.remove();
    updateSummary();
    (neighbor?.querySelector(".delete-button") ?? input).focus();
  });

  row.append(label, remove);
  return row;
}

input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = input.value.trim();

  if (!title) {
    input.setCustomValidity("Введите название задачи.");
    input.reportValidity();
    return;
  }

  const task = { id: crypto.randomUUID(), title, completed: false };
  if (!saveTasks([...tasks, task])) return;

  list.append(createTaskRow(task));
  updateSummary();
  form.reset();
  input.focus();
});

tasks = loadTasks();
list.append(...tasks.map(createTaskRow));
updateSummary();
