
// ==========================================
// STUDYFLOW - TASK MANAGEMENT APPLICATION
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.getElementById("filterButtons");
const submitTaskBtn = document.getElementById("submitTaskBtn");

const totalTasksElement = document.getElementById("totalTasks");
const pendingTasksElement = document.getElementById("pendingTasks");
const completedTasksElement = document.getElementById("completedTasks");
const productivityRateElement = document.getElementById("productivityRate");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const currentDateElement = document.getElementById("currentDate");

let tasks = [];
let currentFilter = "all";
let editingTaskId = null;

// Load saved tasks safely
try {
  const savedTasks = localStorage.getItem("studyflowTasks");
  tasks = savedTasks ? JSON.parse(savedTasks) : [];

  if (!Array.isArray(tasks)) {
    tasks = [];
  }
} catch (error) {
  tasks = [];
}

// Display today's date
function displayCurrentDate() {
  const today = new Date();

  currentDateElement.textContent = today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Save tasks to browser storage
function saveTasks() {
  localStorage.setItem("studyflowTasks", JSON.stringify(tasks));
}

// Create a safe text element
function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

// Format due date
function formatDueDate(date) {
  if (!date) return "No due date";

  const parsedDate = new Date(date + "T00:00:00");

  if (Number.isNaN(parsedDate.getTime())) {
    return "No due date";
  }

  return "Due: " + parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Render tasks on the screen
function renderTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.category.toLowerCase().includes(searchText) ||
      task.priority.toLowerCase().includes(searchText);

    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "completed" && task.completed) ||
      (currentFilter === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  if (filteredTasks.length === 0) {
    emptyState.style.display = "block";

    const heading = emptyState.querySelector("h3");
    const message = emptyState.querySelector("p");

    if (tasks.length === 0) {
      heading.textContent = "No tasks yet";
      message.textContent =
        "Add your first task above and start organizing your day.";
    } else if (searchText || currentFilter !== "all") {
      heading.textContent = "No matching tasks";
      message.textContent =
        "Try another search or choose a different filter.";
    } else {
      heading.textContent = "No tasks yet";
      message.textContent = "Add a new task to get started.";
    }

    return;
  }

  emptyState.style.display = "none";

  filteredTasks.forEach((task) => {
    const taskItem = document.createElement("article");
    taskItem.className = "task-item";

    if (task.completed) {
      taskItem.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as completed");

    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const title = createTextElement("p", "task-title", task.title);

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const category = createTextElement(
      "span",
      "task-badge",
      task.category
    );

    const priorityClass =
      "task-badge priority-" + task.priority.toLowerCase();

    const priority = createTextElement(
      "span",
      priorityClass,
      task.priority + " Priority"
    );

    const dueDate = createTextElement(
      "span",
      "",
      formatDueDate(task.dueDate)
    );

    meta.append(category, priority, dueDate);
    details.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = createTextElement("button", "edit-btn", "Edit");
    editButton.type = "button";
    editButton.addEventListener("click", () => {
      editTask(task.id);
    });

    const deleteButton = createTextElement(
      "button",
      "delete-btn",
      "Delete"
    );

    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);

    taskItem.append(checkbox, details, actions);
    taskList.appendChild(taskItem);
  });
}

// Update dashboard statistics
function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;

  const productivity =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasksElement.textContent = total;
  pendingTasksElement.textContent = pending;
  completedTasksElement.textContent = completed;
  productivityRateElement.textContent = productivity + "%";

  progressBar.style.width = productivity + "%";
  progressLabel.textContent = productivity + "%";
}

// Add a new task
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) {
    alert("Please enter a task name.");
    taskInput.focus();
    return;
  }

  if (editingTaskId !== null) {
    const taskToUpdate = tasks.find(
      task => task.id === editingTaskId
    );

    if (taskToUpdate) {
      taskToUpdate.title = title;
      taskToUpdate.category = taskCategory.value;
      taskToUpdate.priority = taskPriority.value;
      taskToUpdate.dueDate = taskDueDate.value;
    }

    editingTaskId = null;
    submitTaskBtn.textContent = "＋ Add Task";
  } else {
    const newTask = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      title: title,
      category: taskCategory.value,
      priority: taskPriority.value,
      dueDate: taskDueDate.value,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
  }

  saveTasks();
  taskForm.reset();
  renderTasks();
  updateStatistics();
});

// Mark task as completed or pending
function toggleTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  task.completed = !task.completed;

  saveTasks();
  renderTasks();
  updateStatistics();
}

// Edit an existing task
function editTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  taskInput.value = task.title;
  taskCategory.value = task.category;
  taskPriority.value = task.priority;
  taskDueDate.value = task.dueDate || "";

  editingTaskId = id;
  submitTaskBtn.textContent = "Save Changes";

  taskInput.focus();

  taskForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Delete a task
function deleteTask(id) {
  const shouldDelete = confirm(
    "Are you sure you want to delete this task?"
  );

  if (!shouldDelete) return;

  tasks = tasks.filter(task => task.id !== id);

  if (editingTaskId === id) {
    editingTaskId = null;
    taskForm.reset();
    submitTaskBtn.textContent = "＋ Add Task";
  }

  saveTasks();
  renderTasks();
  updateStatistics();
}

// Search tasks
searchInput.addEventListener("input", function () {
  renderTasks();
});

// Filter tasks
filterButtons.addEventListener("click", function (event) {
  const clickedButton = event.target.closest(".filter-btn");

  if (!clickedButton) return;

  currentFilter = clickedButton.dataset.filter;

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.remove("active");
  });

  clickedButton.classList.add("active");

  renderTasks();
});

// Reset edit mode if the form is manually reset
taskForm.addEventListener("reset", function () {
  if (editingTaskId !== null) {
    editingTaskId = null;
    submitTaskBtn.textContent = "＋ Add Task";
  }
});

// Initial application setup
displayCurrentDate();
renderTasks();
updateStatistics();
