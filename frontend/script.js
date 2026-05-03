const API_URL = "http://localhost/task_app/backend/";

let token = localStorage.getItem("task_app_token") || "";
let currentUsername = localStorage.getItem("task_app_username") || "";
let allTasks = [];

const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const dashboardSection = document.getElementById("dashboardSection");
const messageBox = document.getElementById("messageBox");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const taskForm = document.getElementById("taskForm");

const goRegisterBtn = document.getElementById("goRegisterBtn");
const goLoginBtn = document.getElementById("goLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const refreshTasksBtn = document.getElementById("refreshTasksBtn");

const welcomeText = document.getElementById("welcomeText");
const taskTableBody = document.getElementById("taskTableBody");
const emptyTaskText = document.getElementById("emptyTaskText");

const taskId = document.getElementById("taskId");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const formTitle = document.getElementById("formTitle");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");
const highPriorityCount = document.getElementById("highPriorityCount");

function showMessage(text, type = "info") {
    messageBox.textContent = text;
    messageBox.className = `message ${type}`;

    setTimeout(() => {
        messageBox.classList.add("hidden");
    }, 3500);
}

function showLogin() {
    loginSection.classList.remove("hidden");
    registerSection.classList.add("hidden");
    dashboardSection.classList.add("hidden");
}

function showRegister() {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
}

function showDashboard() {
    loginSection.classList.add("hidden");
    registerSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    welcomeText.textContent = currentUsername ? `Welcome, ${currentUsername}` : "Welcome";
    loadTasks();
}

async function apiRequest(endpoint, method = "GET", body = null, useAuth = false) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (useAuth) {
        headers.Authorization = token;
    }

    const options = {
        method,
        headers
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(API_URL + endpoint, options);
    const text = await response.text();

    let data;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new Error("Invalid JSON from " + endpoint + ": " + text);
    }

    return data;
}

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value.trim();

    try {
        const data = await apiRequest("register.php", "POST", { username, password });

        if (data.status === "success") {
            registerForm.reset();
            showLogin();
            showMessage("Registration successful. Now login.", "success");
        } else {
            showMessage(data.message || "Registration failed.", "error");
        }
    } catch (error) {
        showMessage("Cannot connect to register.php.", "error");
        console.error(error);
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    try {
        const data = await apiRequest("login.php", "POST", { username, password });

        if (data.status === "success" && data.token) {
            token = data.token;
            currentUsername = username;

            localStorage.setItem("task_app_token", token);
            localStorage.setItem("task_app_username", currentUsername);

            loginForm.reset();
            showMessage("Login successful.", "success");
            showDashboard();
        } else {
            showMessage(data.message || "Invalid username or password.", "error");
        }
    } catch (error) {
        showMessage("Cannot connect to login.php.", "error");
        console.error(error);
    }
});

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
        task: taskInput.value.trim(),
        priority: priorityInput.value,
        due_date: dueDateInput.value || null
    };

    if (!payload.task) {
        showMessage("Please enter a task title.", "error");
        return;
    }

    try {
        let data;

        if (taskId.value) {
            payload.id = taskId.value;
            data = await apiRequest("update_task.php", "POST", payload, true);
        } else {
            data = await apiRequest("add_task.php", "POST", payload, true);
        }

        if (data.status === "success") {
            resetTaskForm();
            showMessage(data.message || "Task saved successfully.", "success");
            loadTasks();
        } else if (data.status === "unauthorized") {
            handleUnauthorized();
        } else {
            showMessage(data.message || "Task was not saved.", "error");
        }
    } catch (error) {
        showMessage("Task save failed. Check backend API and database.", "error");
        console.error(error);
    }
});

async function loadTasks() {
    if (!token) {
        showLogin();
        return;
    }

    try {
        const data = await apiRequest("get_task.php", "GET", null, true);

        if (data.status === "unauthorized") {
            handleUnauthorized();
            return;
        }

        if (!Array.isArray(data)) {
            allTasks = [];
        } else {
            allTasks = data;
        }

        updateStats();
        renderTasks();
    } catch (error) {
        showMessage("Cannot load tasks.", "error");
        console.error(error);
    }
}

function renderTasks() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTasks = allTasks.filter((task) => {
        const titleMatch = task.task.toLowerCase().includes(searchTerm);
        const statusMatch = selectedStatus === "All" || task.status === selectedStatus;
        const priorityMatch = selectedPriority === "All" || task.priority === selectedPriority;

        return titleMatch && statusMatch && priorityMatch;
    });

    taskTableBody.innerHTML = "";

    if (filteredTasks.length === 0) {
        emptyTaskText.classList.remove("hidden");
        return;
    }

    emptyTaskText.classList.add("hidden");

    filteredTasks.forEach((task) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <div class="task-title">${escapeHtml(task.task)}</div>
                <small class="muted">Created: ${task.created_at || "-"}</small>
            </td>
            <td>
                <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
            </td>
            <td>
                <span class="badge status-${task.status.toLowerCase()}">${task.status}</span>
            </td>
            <td>${task.due_date || "-"}</td>
            <td>
                <div class="action-buttons">
                    <button type="button" onclick="editTask(${task.id})">Edit</button>
                    <button type="button" class="dark-button" onclick="toggleTaskStatus(${task.id}, '${task.status}')">
                        ${task.status === "Completed" ? "Undo" : "Complete"}
                    </button>
                    <button type="button" class="danger-button" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </td>
        `;

        taskTableBody.appendChild(tr);
    });
}

function updateStats() {
    totalCount.textContent = allTasks.length;
    pendingCount.textContent = allTasks.filter((task) => task.status === "Pending").length;
    completedCount.textContent = allTasks.filter((task) => task.status === "Completed").length;
    highPriorityCount.textContent = allTasks.filter((task) => task.priority === "High").length;
}

function editTask(id) {
    const task = allTasks.find((item) => Number(item.id) === Number(id));

    if (!task) {
        showMessage("Task not found.", "error");
        return;
    }

    taskId.value = task.id;
    taskInput.value = task.task;
    priorityInput.value = task.priority;
    dueDateInput.value = task.due_date || "";

    formTitle.textContent = "Edit Task";
    saveTaskBtn.textContent = "Update Task";
    cancelEditBtn.classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function toggleTaskStatus(id, currentStatus) {
    const newStatus = currentStatus === "Completed" ? "Pending" : "Completed";

    try {
        const data = await apiRequest("update_status.php", "POST", {
            id,
            status: newStatus
        }, true);

        if (data.status === "success") {
            showMessage("Task status updated.", "success");
            loadTasks();
        } else {
            showMessage(data.message || "Status update failed.", "error");
        }
    } catch (error) {
        showMessage("Status update failed.", "error");
        console.error(error);
    }
}

async function deleteTask(id) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) {
        return;
    }

    try {
        const data = await apiRequest("delete_task.php", "POST", { id }, true);

        if (data.status === "success") {
            showMessage("Task deleted successfully.", "success");
            loadTasks();
        } else {
            showMessage(data.message || "Task delete failed.", "error");
        }
    } catch (error) {
        showMessage("Task delete failed.", "error");
        console.error(error);
    }
}

function resetTaskForm() {
    taskId.value = "";
    taskForm.reset();
    priorityInput.value = "Medium";
    formTitle.textContent = "Add New Task";
    saveTaskBtn.textContent = "Add Task";
    cancelEditBtn.classList.add("hidden");
}

logoutBtn.addEventListener("click", async () => {
    try {
        if (token) {
            await apiRequest("logout.php", "POST", null, true);
        }
    } catch (error) {
        console.error(error);
    }

    token = "";
    currentUsername = "";
    allTasks = [];

    localStorage.removeItem("task_app_token");
    localStorage.removeItem("task_app_username");

    resetTaskForm();
    showLogin();
    showMessage("Logged out successfully.", "success");
});

function handleUnauthorized() {
    token = "";
    currentUsername = "";
    allTasks = [];

    localStorage.removeItem("task_app_token");
    localStorage.removeItem("task_app_username");

    showLogin();
    showMessage("Session expired. Please login again.", "error");
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

goRegisterBtn.addEventListener("click", showRegister);
goLoginBtn.addEventListener("click", showLogin);
refreshTasksBtn.addEventListener("click", loadTasks);
cancelEditBtn.addEventListener("click", resetTaskForm);

searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

if (token) {
    showDashboard();
} else {
    showLogin();
}
