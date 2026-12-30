const storageKey = "my-first-project.tasks";
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const list = document.querySelector("#tasks");
const emptyState = document.querySelector("#empty-state");
const template = document.querySelector("#task-template");
const count = document.querySelector("#task-count");
const ring = document.querySelector("#progress-ring");
const storageStatus = document.querySelector("#storage-status");

let tasks = [];

function showStorageStatus(message = "") {
  storageStatus.textContent = message;
  storageStatus.hidden = message === "";
}

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(savedTasks) || !savedTasks.every(task =>
      task && typeof task.title === "string" && typeof task.completed === "boolean"
    )) {
      throw new Error("Invalid task data");
    }
    return savedTasks;
  } catch {
    showStorageStatus("저장된 할 일을 불러올 수 없어요.");
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    showStorageStatus();
  } catch {
    showStorageStatus("브라우저에 저장할 수 없어요. 새로고침하면 최근 변경 내용이 사라질 수 있어요.");
  }
}

function updateOverview() {
  const completed = tasks.filter(task => task.completed).length;
  count.textContent = `${completed} / ${tasks.length}개`;
  ring.style.setProperty("--completion", `${tasks.length ? completed / tasks.length * 100 : 0}%`);
  list.hidden = tasks.length === 0;
  emptyState.hidden = tasks.length > 0;
}

function addTaskRow(task) {
  const row = template.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector("input");
  const deleteButton = row.querySelector("button");

  row.querySelector(".task-title").textContent = task.title;
  checkbox.checked = task.completed;
  deleteButton.setAttribute("aria-label", `${task.title} 삭제`);

  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    updateOverview();
  });

  deleteButton.addEventListener("click", () => {
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    tasks = tasks.filter(item => item !== task);
    row.remove();
    saveTasks();
    updateOverview();
    const nextFocus = neighbor?.querySelector("button") ?? titleInput;
    nextFocus.focus();
  });

  list.append(row);
}

titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity("할 일을 입력해 주세요.");
    titleInput.reportValidity();
    return;
  }

  const task = { title, completed: false };
  tasks.push(task);
  addTaskRow(task);
  saveTasks();
  updateOverview();
  titleInput.value = "";
  titleInput.focus();
});

tasks = loadTasks();
tasks.forEach(addTaskRow);
updateOverview();
