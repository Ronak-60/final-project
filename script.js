// Select elements
const taskInput = document.getElementById("taskInput");
const reminderInput = document.getElementById("reminderInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

// Load tasks from localStorage
document.addEventListener("DOMContentLoaded", loadTasks);

// Add Task
addBtn.addEventListener("click", () => {
  const taskText = taskInput.value.trim();
  const reminderTime = parseInt(reminderInput.value);

  if (taskText === "") {
    alert("Please enter a task!");
    return;
  }

  addTask(taskText, false, Date.now(), "", reminderTime);
  saveTasks();
  taskInput.value = "";
  reminderInput.value = "";
});

// Add task function
function addTask(text, completed = false, startTime = Date.now(), duration = "", reminder = null) {
  const li = document.createElement("li");

  // Text span
  const taskSpan = document.createElement("span");
  taskSpan.textContent = text;

  // Duration span
  const timeSpan = document.createElement("small");
  timeSpan.style.marginLeft = "10px";
  timeSpan.style.color = "#555";
  if (duration) timeSpan.textContent = `⏱️ ${duration}`;

  // Double click to complete
  li.addEventListener("dblclick", () => {
    if (!li.classList.contains("completed")) {
      li.classList.add("completed");
      const endTime = Date.now();
      const diff = Math.floor((endTime - startTime) / 1000);
      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      const durationText = `${minutes > 0 ? minutes + " min " : ""}${seconds} sec`;
      timeSpan.textContent = `⏱️ Completed in ${durationText}`;
    } else {
      li.classList.remove("completed");
      timeSpan.textContent = "";
    }
    saveTasks();
  });

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "🗑️";
  deleteBtn.classList.add("delete-btn");
  deleteBtn.onclick = () => {
    li.remove();
    saveTasks();
  };

  li.appendChild(taskSpan);
  li.appendChild(timeSpan);
  li.appendChild(deleteBtn);

  if (completed) li.classList.add("completed");
  taskList.appendChild(li);

  // Reminder feature
  if (reminder && !completed) {
    setTimeout(() => {
      alert(`⏰ Reminder: Don’t forget your task – ${text}`);
      if (Notification.permission === "granted") {
        new Notification("⏰ Reminder", {
          body: `Don't forget your task: ${text}`,
        });
      }
    }, reminder * 60 * 1000);
  }
}

// Save tasks to localStorage
function saveTasks() {
  const tasks = [];
  document.querySelectorAll("#taskList li").forEach(li => {
    const taskText = li.querySelector("span").textContent;
    const completed = li.classList.contains("completed");
    const duration = li.querySelector("small").textContent.replace("⏱️ ", "");
    const startTime = Date.now();
    tasks.push({ text: taskText, completed, startTime, duration });
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.forEach(task => addTask(task.text, task.completed, task.startTime, task.duration));
}

// Ask notification permission
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}
