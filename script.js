// TaskFlow - Week 2 JavaScript

// Get HTML elements
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const addTaskBtn = document.getElementById("addTaskBtn");

// Get all columns
const columns = document.querySelectorAll(".column");

// Create buttons for each task
function addTaskButtons(taskCard) {

    const actions = document.createElement("div");
    actions.classList.add("task-actions");

    // Move Left button
    const moveLeftBtn = document.createElement("button");
    moveLeftBtn.textContent = "⬅ Move Left";
    moveLeftBtn.type = "button";

    moveLeftBtn.addEventListener("click", function () {
        const currentColumn = taskCard.closest(".column");
        const previousColumn = currentColumn.previousElementSibling;

        if (previousColumn) {
            previousColumn.querySelector(".task-list").appendChild(taskCard);
            updateCounts();
            updateMoveButtons();
        }
    });

    // Move Right button
    const moveRightBtn = document.createElement("button");
    moveRightBtn.textContent = "Move Right ➡";
    moveRightBtn.type = "button";

    moveRightBtn.addEventListener("click", function () {
        const currentColumn = taskCard.closest(".column");
        const nextColumn = currentColumn.nextElementSibling;

        if (nextColumn) {
            nextColumn.querySelector(".task-list").appendChild(taskCard);
            updateCounts();
            updateMoveButtons();
        }
    });

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑 Delete";
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", function () {
        taskCard.remove();
        updateCounts();
        updateMoveButtons();
    });

    // Add buttons to task card
    actions.appendChild(moveLeftBtn);
    actions.appendChild(moveRightBtn);
    actions.appendChild(deleteBtn);

    taskCard.appendChild(actions);
}

// Update Move button states
function updateMoveButtons() {

    document.querySelectorAll(".task-card").forEach(function (card) {

        const currentColumn = card.closest(".column");
        const columnsArray = Array.from(columns);
        const columnIndex = columnsArray.indexOf(currentColumn);

        const buttons = card.querySelectorAll(".task-actions button");

        buttons[0].disabled = columnIndex === 0;
        buttons[1].disabled = columnIndex === columnsArray.length - 1;

    });
}

// Add buttons to existing tasks
document.querySelectorAll(".task-card").forEach(function (card) {
    addTaskButtons(card);
});

// Add Task functionality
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

    const taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    const taskTitle = document.createElement("h3");
    taskTitle.textContent = taskName;

    const priorityLabel = document.createElement("span");
    priorityLabel.classList.add("priority");
    priorityLabel.classList.add("priority-" + priority.toLowerCase());
    priorityLabel.textContent = priority;

    const dueDate = document.createElement("p");
    dueDate.textContent = "Due: Not set";

    taskCard.appendChild(taskTitle);
    taskCard.appendChild(priorityLabel);
    taskCard.appendChild(dueDate);

    addTaskButtons(taskCard);

    document.querySelector("#todo .task-list").appendChild(taskCard);

    taskInput.value = "";
    prioritySelect.value = "";

    updateCounts();
    updateMoveButtons();

});

// Update task counts
function updateCounts() {

    columns.forEach(function (column) {

        const taskCount = column.querySelectorAll(".task-card").length;
        column.querySelector(".count").textContent = taskCount;

    });

}

// Initial updates
updateCounts();
updateMoveButtons();