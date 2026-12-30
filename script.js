// TaskFlow - Week 3 JavaScript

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

// Create task buttons
function addTaskButtons(taskCard, task) {

    const actions = document.createElement("div");
    actions.classList.add("task-actions");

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

    const moveRightBtn = document.createElement("button");
    moveRightBtn.textContent = "Move Right ➡";
    moveRightBtn.type = "button";

    moveRightBtn.addEventListener("click", function () {
        const currentIndex = columnsArray().indexOf(task.status);

        if (currentIndex < 2) {
            task.status = columnsArray()[currentIndex + 1];
            saveTasks();
            renderTasks();
        }
    });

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
    moveRightBtn.disabled = index === 2;
}

// Get column IDs in order
function columnsArray() {
    return Array.from(columns).map(function (column) {
        return column.id;
    });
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

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.title;

        const priorityLabel = document.createElement("span");
        priorityLabel.classList.add("priority");
        priorityLabel.classList.add("priority-" + task.priority.toLowerCase());
        priorityLabel.textContent = task.priority;

        const dueDate = document.createElement("p");
        dueDate.textContent = task.dueDate || "Due: Not set";

        taskCard.appendChild(taskTitle);
        taskCard.appendChild(priorityLabel);
        taskCard.appendChild(dueDate);

        addTaskButtons(taskCard, task);

        const targetColumn = document.querySelector("#" + task.status);

        if (targetColumn) {
            targetColumn.querySelector(".task-list").appendChild(taskCard);
        }
    });

    updateCounts();
}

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
                importMessage.textContent = "5 sample tasks imported successfully!";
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