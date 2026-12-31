// TaskFlow - Week 4 JavaScript
// Drag and Drop, Local Storage, API Integration and Live Search

// Get HTML elements
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const addTaskBtn = document.getElementById("addTaskBtn");

const columns = document.querySelectorAll(".column");

const searchInput = document.getElementById("searchInput");
const importBtn = document.getElementById("importBtn");
const importMessage = document.getElementById("importMessage");

// Task data
let tasks = [];

// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Load tasks from Local Storage
function loadTasks() {
    const savedTasks = localStorage.getItem("taskflowTasks");

    if (savedTasks) {
        try {
            const parsedTasks = JSON.parse(savedTasks);
            tasks = Array.isArray(parsedTasks) ? parsedTasks : [];
        } catch (error) {
            console.error("Could not load saved tasks:", error);
            tasks = [];
        }
    } else {
        tasks = [];

        document.querySelectorAll(".task-card").forEach(function (card) {
            const column = card.closest(".column");
            const title = card.querySelector("h3");
            const priority = card.querySelector(".priority");
            const dueDate = card.querySelector("p");

            if (column && title) {
                tasks.push({
                    id: Date.now() + Math.random(),
                    title: title.textContent,
                    priority: priority ? priority.textContent : "Medium",
                    status: column.id,
                    dueDate: dueDate ? dueDate.textContent : "Due: Not set"
                });
            }
        });

        saveTasks();
    }
}

// Get column IDs in order
function columnsArray() {
    return Array.from(columns).map(function (column) {
        return column.id;
    });
}

// Create task buttons
function addTaskButtons(taskCard, task) {

    const actions = document.createElement("div");
    actions.classList.add("task-actions");

    // Move Left button
    const moveLeftBtn = document.createElement("button");
    moveLeftBtn.textContent = "⬅ Move Left";
    moveLeftBtn.type = "button";

    moveLeftBtn.addEventListener("click", function () {
        const currentIndex = columnsArray().indexOf(task.status);

        if (currentIndex > 0) {
            task.status = columnsArray()[currentIndex - 1];
            saveTasks();
            renderTasks();
        }
    });

    // Move Right button
    const moveRightBtn = document.createElement("button");
    moveRightBtn.textContent = "Move Right ➡";
    moveRightBtn.type = "button";

    moveRightBtn.addEventListener("click", function () {
        const currentIndex = columnsArray().indexOf(task.status);

        if (currentIndex < columnsArray().length - 1) {
            task.status = columnsArray()[currentIndex + 1];
            saveTasks();
            renderTasks();
        }
    });

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑 Delete";
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", function () {
        tasks = tasks.filter(function (item) {
            return item.id !== task.id;
        });

        saveTasks();
        renderTasks();
    });

    actions.appendChild(moveLeftBtn);
    actions.appendChild(moveRightBtn);
    actions.appendChild(deleteBtn);

    taskCard.appendChild(actions);

    const index = columnsArray().indexOf(task.status);

    moveLeftBtn.disabled = index === 0;
    moveRightBtn.disabled = index === columnsArray().length - 1;
}

// Display tasks
function renderTasks() {

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    columns.forEach(function (column) {
        column.querySelector(".task-list").innerHTML = "";
    });

    tasks.forEach(function (task) {

        const matchesSearch = task.title.toLowerCase().includes(searchText);

        if (!matchesSearch) {
            return;
        }

        const taskCard = document.createElement("div");
        taskCard.classList.add("task-card");

        // WEEK 4 - Enable Drag and Drop
        taskCard.draggable = true;

        taskCard.addEventListener("dragstart", function (event) {
            event.dataTransfer.setData("text/plain", String(task.id));
            event.dataTransfer.effectAllowed = "move";

            taskCard.classList.add("dragging");
        });

        taskCard.addEventListener("dragend", function () {
            taskCard.classList.remove("dragging");

            columns.forEach(function (column) {
                column.classList.remove("drag-over");
            });
        });

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.title;

        const priorityLabel = document.createElement("span");
        priorityLabel.classList.add("priority");
        priorityLabel.classList.add(
            "priority-" + task.priority.toLowerCase()
        );
        priorityLabel.textContent = task.priority;

        const dueDate = document.createElement("p");
        dueDate.textContent = task.dueDate || "Due: Not set";

        taskCard.appendChild(taskTitle);
        taskCard.appendChild(priorityLabel);
        taskCard.appendChild(dueDate);

        // Keep keyboard-friendly move buttons
        addTaskButtons(taskCard, task);

        const targetColumn = document.getElementById(task.status);

        if (targetColumn) {
            targetColumn.querySelector(".task-list").appendChild(taskCard);
        }
    });

    updateCounts();
}

// WEEK 4 - Drag and Drop Column Events
columns.forEach(function (column) {

    // Allow dropping tasks
    column.addEventListener("dragover", function (event) {
        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        column.classList.add("drag-over");
    });

    // Remove highlight when leaving the column
    column.addEventListener("dragleave", function (event) {

        if (!column.contains(event.relatedTarget)) {
            column.classList.remove("drag-over");
        }
    });

    // Drop task into another column
    column.addEventListener("drop", function (event) {
        event.preventDefault();

        column.classList.remove("drag-over");

        const taskId = event.dataTransfer.getData("text/plain");

        const draggedTask = tasks.find(function (task) {
            return String(task.id) === taskId;
        });

        if (!draggedTask) {
            return;
        }

        // Update task status
        draggedTask.status = column.id;

        // Save changes
        saveTasks();

        // Refresh board
        renderTasks();
    });
});

// Update task counts
function updateCounts() {

    columns.forEach(function (column) {

        const count = tasks.filter(function (task) {
            return task.status === column.id;
        }).length;

        column.querySelector(".count").textContent = count;
    });
}

// Add new task
addTaskBtn.addEventListener("click", function () {

    const taskName = taskInput.value.trim();
    const priority = prioritySelect.value;

    if (taskName === "") {
        alert("Please enter a task name!");
        return;
    }

    if (priority === "") {
        alert("Please select a priority!");
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        title: taskName,
        priority: priority,
        status: "todo",
        dueDate: "Due: Not set"
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    prioritySelect.value = "";
});

// Live search
if (searchInput) {
    searchInput.addEventListener("input", renderTasks);
}

// Import sample tasks from API
if (importBtn) {

    importBtn.addEventListener("click", async function () {

        importBtn.disabled = true;
        importBtn.textContent = "Importing...";

        if (importMessage) {
            importMessage.textContent = "";
        }

        try {

            const response = await fetch(
                "https://jsonplaceholder.typicode.com/todos?_limit=5"
            );

            if (!response.ok) {
                throw new Error("Unable to fetch sample tasks.");
            }

            const sampleTasks = await response.json();

            sampleTasks.forEach(function (item) {

                tasks.push({
                    id: Date.now() + Math.random(),
                    title: item.title,
                    priority: "Medium",
                    status: item.completed ? "done" : "todo",
                    dueDate: "Due: Not set"
                });

            });

            saveTasks();
            renderTasks();

            if (importMessage) {
                importMessage.textContent =
                    "5 sample tasks imported successfully!";
            }

        } catch (error) {

            if (importMessage) {
                importMessage.textContent =
                    "Sorry, tasks could not be imported. Please check your internet connection and try again.";
            }

            console.error("Import error:", error);

        } finally {

            importBtn.disabled = false;
            importBtn.textContent = "Import Sample Tasks";
        }
    });
}

// Start the application
loadTasks();
renderTasks();