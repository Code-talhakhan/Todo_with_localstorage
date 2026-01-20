
const tickSound = new Audio("sound.mp3.wav"); 
tickSound.volume = 0.6;

// Unlock sound on first user interaction
let soundUnlocked = false;
document.body.addEventListener("click", () => {
  if (!soundUnlocked) {
    tickSound.play().then(()=>tickSound.pause()).catch(()=>{});
    soundUnlocked = true;
  }
}, { once: true });

// ==== THEME TOGGLE ====
const toggleBtn = document.getElementById("themeToggle");
const STORAGE_KEY = "todos";
const THEME_KEY = "theme";

// Load saved theme
if(localStorage.getItem(THEME_KEY) === "dark"){
  document.body.classList.add("dark");
  toggleBtn.textContent = "☀️";
}

toggleBtn.onclick = () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  toggleBtn.textContent = isDark ? "☀️" : "🌙";
};

//STATE 
let state = { isUpdate:false, updateIndex:null, deleteIndex:null };

//DOM ELEMENTS 
const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const submitBtn = document.getElementById("taskSubmit");
const taskContainer = document.getElementById("taskContainer");
const totalTasks = document.getElementById("totalTasks");
const formNote = document.getElementById("formNote");

const modal = document.getElementById("deleteModal");
const modalText = document.getElementById("modalText");
const confirmBtn = document.getElementById("confirmDeleteBtn");
const cancelBtn = document.getElementById("cancelDeleteBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

//INITIALIZE
document.addEventListener("DOMContentLoaded", renderTodos);

//FORM SUBMIT
form.addEventListener("submit", e => {
  e.preventDefault();
  addOrUpdateTodo();
});

//CLEAR ALL
clearAllBtn.addEventListener("click", () => {
  const todos = getTodos();
  if(todos.length === 0) return alert("No todos to clear!");
  state.deleteIndex = "ALL";
  modalText.textContent = "Are you sure you want to delete ALL todos?";
  modal.style.display = "flex";
});

confirmBtn.onclick = confirmDelete;
cancelBtn.onclick = () => modal.style.display = "none";

// STORAGE HELPERS 
function getTodos(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
function saveTodos(todos){ localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }

//  RENDER TODOS 
function renderTodos(){
  const todos = getTodos();
  taskContainer.innerHTML = "";
  totalTasks.textContent = todos.length;

  if(!todos.length){
    taskContainer.innerHTML = `<div class="empty-state">No tasks</div>`;
    return;
  }

  todos.forEach((t,i)=>{
    const taskItem = document.createElement("div");
    taskItem.className = "task-item";

    // Task content
    const taskContent = document.createElement("div");
    taskContent.className = `task-content ${t.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = t.completed;
    checkbox.dataset.index = i;

    const span = document.createElement("span");
    span.textContent = t.text;

    taskContent.appendChild(checkbox);
    taskContent.appendChild(span);

    // Task actions
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "task-btn update-btn";
    editBtn.textContent = "Edit";
    editBtn.onclick = () => editTodo(i);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "task-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = () => deleteTodo(i);

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    taskItem.appendChild(taskContent);
    taskItem.appendChild(actions);

    taskContainer.appendChild(taskItem);
  });
}

// ADD / UPDATE TODO 
function addOrUpdateTodo(){
  const value = input.value.trim();
  if(!value) return alert("Enter a todo!");

  let todos = getTodos();

  if(state.isUpdate){
    todos[state.updateIndex].text = value;
    state.isUpdate = false;
    state.updateIndex = null;
    submitBtn.textContent = "Add";
    formNote.textContent = "Add a new task to your list";
  } else {
    todos.unshift({ text:value, completed:false });
  }

  saveTodos(todos);
  input.value = "";
  renderTodos();
}

//  EDIT TODO 
function editTodo(index){
  const todos = getTodos();
  input.value = todos[index].text;
  input.focus();
  state.isUpdate = true;
  state.updateIndex = index;
  submitBtn.textContent = "Update";
  formNote.textContent = "Edit your task and click Update";
}

//  DELETE TODO 
function deleteTodo(index){
  const todos = getTodos();
  state.deleteIndex = index;
  modalText.textContent = `Delete "${todos[index].text}" ?`;
  modal.style.display = "flex";
}

function confirmDelete(){
  let todos = getTodos();
  if(state.deleteIndex === "ALL"){
    todos = [];
  } else {
    todos.splice(state.deleteIndex, 1);
  }
  saveTodos(todos);
  modal.style.display = "none";
  state.deleteIndex = null;
  renderTodos();
}

//TOGGLE COMPLETE + SOUND 
document.body.addEventListener("change", function(e){
  if(e.target.matches('input[type="checkbox"]') && soundUnlocked){
    const index = e.target.dataset.index;
    let todos = getTodos();
    todos[index].completed = e.target.checked;
    saveTodos(todos);
    renderTodos();

    // Play tick sound
    tickSound.currentTime = 0;
    tickSound.play().catch(()=>{});
  }
});
