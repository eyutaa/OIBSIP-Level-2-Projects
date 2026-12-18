
// ================================================
// STUDYFLOW - ADVANCED STUDENT PRODUCTIVITY PLANNER
// ================================================

// 1. GET HTML ELEMENTS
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
const cancelEditBtn = document.getElementById("cancelEditBtn");
const sortTasks = document.getElementById("sortTasks");

const totalTasksElement = document.getElementById("totalTasks");
const pendingTasksElement = document.getElementById("pendingTasks");
const completedTasksElement = document.getElementById("completedTasks");
const productivityRateElement = document.getElementById("productivityRate");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const progressTrack = document.getElementById("progressTrack");
const currentDateElement = document.getElementById("currentDate");

// 2. APPLICATION STATE
let tasks = [];
let currentFilter = "all";
let editingTaskId = null;

// 3. LOAD SAVED TASKS SAFELY
try {
  const savedTasks = localStorage.getItem("studyflowTasks");
  const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

  if (Array.isArray(parsedTasks)) {
    tasks = parsedTasks
      .filter(task => task && typeof task === "object")
      .map(task => ({
        id: String(task.id || Date.now() + Math.random()),
        title: String(task.title || "Untitled task"),
        category: ["Study", "Work", "Personal", "Other"].includes(task.category)
          ? task.category
          : "Other",
        priority: ["High", "Medium", "Low"].includes(task.priority)
          ? task.priority
          : "Medium",
        dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
        completed: Boolean(task.completed),
        createdAt: task.createdAt || new Date().toISOString(),
        completedAt: task.completedAt || null
      }));
  }
} catch (error) {
  console.error("Could not load saved tasks:", error);
  tasks = [];
}

// 4. SAVE TASKS
function saveTasks() {
  try {
    localStorage.setItem("studyflowTasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks:", error);
    alert("Your tasks could not be saved. Browser storage may be full.");
  }
}

// 5. DATE HELPERS
function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function displayCurrentDate() {
  const today = new Date();

  currentDateElement.textContent = today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatDate(dateString) {
  if (!dateString) return "No due date";

  const date = new Date(dateString + "T00:00:00");

  if (Number.isNaN(date.getTime())) {
    return "No due date";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function getDueDateStatus(task) {
  if (!task.dueDate || task.completed) {
    return null;
  }

  const today = getTodayDate();

  if (task.dueDate < today) {
    return {
      text: "Overdue",
      className: "task-overdue"
    };
  }

  if (task.dueDate === today) {
    return {
      text: "Due today",
      className: "task-due-today"
    };
  }

  const todayDate = new Date(today + "T00:00:00");
  const dueDate = new Date(task.dueDate + "T00:00:00");
  const daysRemaining = Math.round(
    (dueDate - todayDate) / (1000 * 60 * 60 * 24)
  );

  if (daysRemaining <= 3) {
    return {
      text: "Due soon",
      className: "task-due-soon"
    };
  }

  return null;
}

// 6. CREATE SAFE TEXT ELEMENTS
function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;

  return element;
}

// 7. GET PRIORITY VALUE FOR SORTING
function getPriorityValue(priority) {
  const priorities = {
    High: 3,
    Medium: 2,
    Low: 1
  };

  return priorities[priority] || 0;
}

// 8. SORT TASKS
function sortTaskList(taskArray) {
  const sortedTasks = [...taskArray];

  switch (sortTasks.value) {
    case "oldest":
      sortedTasks.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      break;

    case "dueDate":
      sortedTasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        return a.dueDate.localeCompare(b.dueDate);
      });
      break;

    case "priority":
      sortedTasks.sort(
        (a, b) =>
          getPriorityValue(b.priority) - getPriorityValue(a.priority)
      );
      break;

    case "newest":
    default:
      sortedTasks.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
  }

  return sortedTasks;
}

// 9. RENDER TASKS
function renderTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.trim().toLowerCase();

  const filteredTasks = tasks.filter(task => {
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

  const visibleTasks = sortTaskList(filteredTasks);

  if (visibleTasks.length === 0) {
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
      heading.textContent = "No tasks to display";
      message.textContent = "Change your sorting option to see your tasks.";
    }

    return;
  }

  emptyState.style.display = "none";

  visibleTasks.forEach(task => {
    const taskItem = document.createElement("article");
    taskItem.className = "task-item";

    if (task.completed) {
      taskItem.classList.add("completed");
    }

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      `Mark ${task.title} as ${task.completed ? "pending" : "completed"}`
    );

    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    // Task details
    const details = document.createElement("div");
    details.className = "task-details";

    const title = createTextElement(
      "p",
      "task-title",
      task.title
    );

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const category = createTextElement(
      "span",
      "task-badge",
      task.category
    );

    const priority = createTextElement(
      "span",
      `task-badge priority-${task.priority.toLowerCase()}`,
      `${task.priority} Priority`
    );

    const dueDate = createTextElement(
      "span",
      "task-due-date",
      task.dueDate ? `Due: ${formatDate(task.dueDate)}` : "No due date"
    );

    meta.append(category, priority, dueDate);

    // Due-date warning
    const dueStatus = getDueDateStatus(task);

    if (dueStatus) {
      const statusBadge = createTextElement(
        "span",
        `task-badge ${dueStatus.className}`,
        dueStatus.text
      );

      meta.appendChild(statusBadge);
    }

    // Creation date
    const createdDate = new Date(task.createdAt);

    if (!Number.isNaN(createdDate.getTime())) {
      const createdLabel = createTextElement(
        "span",
        "task-created-date",
        `Created: ${createdDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric"
        })}`
      );

      meta.appendChild(createdLabel);
    }

    details.append(title, meta);

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = createTextElement(
      "button",
      "edit-btn",
      "Edit"
    );

    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${task.title}`);

    editButton.addEventListener("click", () => {
      editTask(task.id);
    });

    const deleteButton = createTextElement(
      "button",
      "delete-btn",
      "Delete"
    );

    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);

    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);

    taskItem.append(checkbox, details, actions);
    taskList.appendChild(taskItem);
  });
}

// 10. UPDATE DASHBOARD STATISTICS
function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;

  const productivity =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasksElement.textContent = total;
  pendingTasksElement.textContent = pending;
  completedTasksElement.textContent = completed;
  productivityRateElement.textContent = `${productivity}%`;

  progressBar.style.width = `${productivity}%`;
  progressLabel.textContent = `${productivity}%`;

  progressTrack.setAttribute("aria-valuenow", productivity);
}

// 11. RESET FORM AND EDIT MODE
function resetEditMode() {
  editingTaskId = null;
  taskForm.reset();

  submitTaskBtn.textContent = "＋ Add Task";
  cancelEditBtn.hidden = true;
}

function cancelEditing() {
  resetEditMode();
  taskInput.focus();
}

// 12. ADD OR UPDATE TASK
taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) {
    alert("Please enter a task name.");
    taskInput.focus();
    return;
  }

  const selectedDueDate = taskDueDate.value;

  if (selectedDueDate && selectedDueDate < getTodayDate()) {
    const proceed = confirm(
      "This due date is in the past. Do you still want to save this task?"
    );

    if (!proceed) {
      taskDueDate.focus();
      return;
    }
  }

  if (editingTaskId !== null) {
    const taskToUpdate = tasks.find(
      task => task.id === editingTaskId
    );

    if (taskToUpdate) {
      taskToUpdate.title = title;
      taskToUpdate.category = taskCategory.value;
      taskToUpdate.priority = taskPriority.value;
      taskToUpdate.dueDate = selectedDueDate;
    }
  } else {
    const newTask = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      title,
      category: taskCategory.value,
      priority: taskPriority.value,
      dueDate: selectedDueDate,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    tasks.unshift(newTask);
  }

  saveTasks();
  resetEditMode();
  renderTasks();
  updateStatistics();
});

// 13. MARK TASK COMPLETE OR PENDING
function toggleTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  task.completed = !task.completed;

  task.completedAt = task.completed
    ? new Date().toISOString()
    : null;

  saveTasks();
  renderTasks();
  updateStatistics();
}

// 14. EDIT TASK
function editTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  taskInput.value = task.title;
  taskCategory.value = task.category;
  taskPriority.value = task.priority;
  taskDueDate.value = task.dueDate || "";

  editingTaskId = id;

  submitTaskBtn.textContent = "Save Changes";
  cancelEditBtn.hidden = false;

  taskForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  taskInput.focus();
}

// 15. DELETE TASK
function deleteTask(id) {
  const shouldDelete = confirm(
    "Are you sure you want to delete this task?"
  );

  if (!shouldDelete) return;

  tasks = tasks.filter(task => task.id !== id);

  if (editingTaskId === id) {
    resetEditMode();
  }

  saveTasks();
  renderTasks();
  updateStatistics();
}

// 16. SEARCH TASKS
searchInput.addEventListener("input", () => {
  renderTasks();
});

// 17. FILTER TASKS
filterButtons.addEventListener("click", event => {
  const clickedButton = event.target.closest(".filter-btn");

  if (!clickedButton) return;

  currentFilter = clickedButton.dataset.filter;

  document.querySelectorAll(".filter-btn").forEach(button => {
    const isActive = button === clickedButton;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  renderTasks();
});

// 18. SORT TASKS
sortTasks.addEventListener("change", () => {
  renderTasks();
});

// 19. CANCEL EDITING
cancelEditBtn.addEventListener("click", cancelEditing);

// 20. INITIAL APPLICATION SETUP
displayCurrentDate();
renderTasks();
updateStatistics();
