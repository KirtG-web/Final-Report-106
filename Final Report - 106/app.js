// API endpoint
const API = "https://106api-b0bnggbsgnezbzcz.westus3-01.azurewebsites.net/api/tasks";

// Read content from form and create a task
function readContent() {
    let title = $("#txtTitle").val();
    let desc = $("#txtDescription").val();
    let color = $("#selColor").val();
    let date = $("#selDate").val();
    let status = $("#selStatus").val();
    let budget = $("#numBudget").val();

    // Validation
    if (!title || !desc) {
        alert("Please fill out the required fields (title and description).");
        return;
    }

    let taskToSave = new Task(title, desc, color, date, status, budget);
    console.log("Task to save:", taskToSave);

    // Save to server only, DO NOT display
    saveTask(taskToSave);

    // Clear form fields
    $("#txtTitle").val("");
    $("#txtDescription").val("");
    $("#selColor").val("#000000");
    $("#selDate").val("");
    $("#selStatus").val("New");
    $("#numBudget").val("");
}

// Save task to server
function saveTask(task) {
    $.ajax({
        type: "POST",
        url: API,
        data: JSON.stringify(task),
        contentType: "application/json",
        success: function (created) {
            console.log("Task saved to server:", created);
            alert("Task saved successfully! Click 'Load Tasks' to view tasks.");
        },
        error: function (error) {
            console.error("POST error:", error);
            alert("Task could not be saved.");
        }
    });
}

// Load tasks from server and display them
function loadTasks() {
    $.ajax({
        type: "GET",
        url: API,
        dataType: "json",
        success: function (list) {
            $(".pending-task").empty(); // Clear old tasks
            for (let i = 0; i < list.length; i++) {
                if (list[i].name === "adrian") {
                    displayTask(list[i]);
                }
            }
        },
        error: function (err) {
            console.error("GET error:", err);
            alert("Could not load tasks from server.");
        }
    });
}

// Display a single task with Delete button
function displayTask(task) {
    let html = `
        <div class="task-card p-3 mb-3" data-id="${task.id}" style="border-left: 5px solid ${task.color}">
            <h5>${task.title}</h5>
            <p>${task.description}</p>
            <div><strong>Date:</strong> ${task.date}</div>
            <div><strong>Status:</strong> ${task.status}</div>
            <div><strong>Budget:</strong> $${task.budget}</div>
            <button class="btn btn-sm btn-danger btn-delete">Delete</button>
        </div>
    `;
    $(".pending-task").append(html);

    // Attach delete handler
    $(".btn-delete").last().click(function () {
        deleteTask(task.id, $(this).closest(".task-card"));
    });
}

// Delete a single task
function deleteTask(id, cardElement) {
    if (!confirm("Delete this task?")) return;

    $.ajax({
        type: "DELETE",
        url: `${API}/${id}`,
        success: function () {
            cardElement.remove();
            console.log(`Task ${id} deleted.`);
        },
        error: function (err) {
            console.error("DELETE error:", err);
            alert("Could not delete task.");
        }
    });
}

// Delete all tasks (for loaded tasks only)
function deleteAllTasks() {
    let taskCards = $(".pending-task .task-card");
    if (taskCards.length === 0) {
        alert("No tasks loaded to delete.");
        return;
    }

    if (!confirm(`Are you sure you want to delete all ${taskCards.length} loaded tasks?`)) return;

    // Loop through each loaded task and delete without additional prompts
    taskCards.each(function () {
        let id = $(this).data("id");
        let cardElement = $(this);

        $.ajax({
            type: "DELETE",
            url: `${API}/${id}`,
            success: function () {
                cardElement.remove();
                console.log(`Task ${id} deleted.`);
            },
            error: function (err) {
                console.error("DELETE error:", err);
            }
        });
    });
}

// Initialize app
function init() {
    console.log("App initialized");

    $("#btnSave").click(readContent);
    $("#btnDetails").click(loadTasks);
    $("#btnDeleteAll").click(deleteAllTasks);
}

// Run init when window is ready
window.onload = init;