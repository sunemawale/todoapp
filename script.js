// Elements
const authSection = document.getElementById("auth-section");
const nameSection = document.getElementById("name-section");
const todoSection = document.getElementById("todo-section");
const authForm = document.getElementById("auth-form");
const nameForm = document.getElementById("name-form");
const taskForm = document.getElementById("task-form");
const authToggle = document.getElementById("auth-toggle");
const authTitle = document.getElementById("auth-title");
const authBtn = document.getElementById("auth-btn");
const displayUser = document.getElementById("display-user");
const logoutBtn = document.getElementById("logout");
const taskList = document.createElement("ul");
taskList.id = "task-list";
todoSection.appendChild(taskList);

let isLogin = true;
let currentUser = "";
let currentName = "";
let tasks = [];

// Toggle login/signup
authToggle.addEventListener("click", () => {
  isLogin = !isLogin;
  authTitle.textContent = isLogin ? "Login" : "Sign Up";
  authBtn.textContent = isLogin ? "Login" : "Sign Up";
  authToggle.innerHTML = isLogin
    ? `Don't have an account? <span>Sign Up</span>`
    : `Already have an account? <span>Login</span>`;
});

// Auth Form Submit
authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("auth-username").value.trim();
  const password = document.getElementById("auth-password").value;

  if (!username || !password) return;

  if (isLogin) {
    const savedPass = localStorage.getItem(username);
    if (savedPass === password) {
      localStorage.setItem("loggedUser", username);
      currentUser = username;
      showSection("name");
    } else {
      alert("Invalid credentials");
    }
  } else {
    if (localStorage.getItem(username)) {
      alert("User already exists.");
      return;
    }
    localStorage.setItem(username, password);
    alert("Sign-Up successful! You can now log in.");
    isLogin = true;
    authTitle.textContent = "Login";
    authBtn.textContent = "Login";
    authToggle.innerHTML = `Don't have an account? <span>Sign Up</span>`;
  }
});

// Name form submit
nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("username").value.trim();
  if (!name) return;
  currentName = name;
  localStorage.setItem("currentUser", currentUser);
  localStorage.setItem(`${currentUser}-name`, currentName);
  displayUser.textContent = currentName;
  showSection("todo");
  loadTasks();
});

// Logout
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("loggedUser");
  location.reload();
});

// Task Form

function getTaskDataFromForm() {
  return {
    title: document.getElementById("task-title").value,
    desc: document.getElementById("task-desc").value,
    date: document.getElementById("task-date").value,
    start: document.getElementById("task-start").value,
    end: document.getElementById("task-end").value,
    category: document.getElementById("task-category").value,
    priority: document.getElementById("task-priority").value,
    reminder: document.getElementById("task-reminder").checked,
  };
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const task = getTaskDataFromForm();
  tasks.push(task);
  saveTasks();
  renderTasks();
  taskForm.reset();
});

function saveTasks() {
  localStorage.setItem(`${currentUser}-tasks`, JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem(`${currentUser}-tasks`);
  tasks = saved ? JSON.parse(saved) : [];
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="task-title"><strong>${task.title}</strong> (${task.priority})</div>
      <div class="task-detail" id="detail-${index}">
        <p>${task.desc}</p>
        <p><strong>Date:</strong> ${task.date}</p>
        <p><strong>Start:</strong> ${task.start}</p>
        <p><strong>End:</strong> ${task.end}</p>
        <p><strong>Category:</strong> ${task.category}</p>
        <p><strong>Reminder:</strong> ${task.reminder ? "Yes" : "No"}</p>
        <div class="task-actions">
          <button onclick="editTask(${index})">Edit</button>
          <button onclick="deleteTask(${index})">Done</button>
        </div>
      </div>
    `;
    li.addEventListener("click", (e) => {
      if (!e.target.closest("button")) {
        const detail = document.getElementById(`detail-${index}`);
        detail.style.display = detail.style.display === "block" ? "none" : "block";
      }
    });
    taskList.appendChild(li);
  });
}

// Edit Task
window.editTask = function(index) {
  const task = tasks[index];
  document.getElementById("task-title").value = task.title;
  document.getElementById("task-desc").value = task.desc;
  document.getElementById("task-date").value = task.date;
  document.getElementById("task-start").value = task.start;
  document.getElementById("task-end").value = task.end;
  document.getElementById("task-category").value = task.category;
  document.getElementById("task-priority").value = task.priority;
  document.getElementById("task-reminder").checked = task.reminder;
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
};

// Delete Task
window.deleteTask = function(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
};

// Show Sections
function showSection(section) {
  authSection.classList.add("hidden");
  nameSection.classList.add("hidden");
  todoSection.classList.add("hidden");

  if (section === "auth") authSection.classList.remove("hidden");
  else if (section === "name") nameSection.classList.remove("hidden");
  else if (section === "todo") todoSection.classList.remove("hidden");
}


window.onload = () => {
  const logged = localStorage.getItem("loggedUser");
  const current = localStorage.getItem("currentUser");

  if (logged && !current) {
    currentUser = logged;
    showSection("name");
  } else if (current) {
    currentUser = current;
    currentName = localStorage.getItem(`${currentUser}-name`);
    displayUser.textContent = currentName;
    showSection("todo");
    loadTasks();
  } else {
    showSection("auth");
  }
};
