(function () {
  // ---------- core state ----------
  let tasks = []; // array of { id, text, completed }

  // DOM references
  const taskInput = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const todoList = document.getElementById('todoList');
  const counterText = document.getElementById('counterText');
  const taskCounterBadge = document.getElementById('taskCounterBadge');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const todoCard = document.getElementById('todoCard');

  // ---------- localstorage helpers ----------
  const STORAGE_KEY = 'dynamic_todo_tasks_v1';

  function loadTasksFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        tasks = JSON.parse(stored);
        tasks = tasks.map((t, idx) => ({
          id: t.id || Date.now() + idx + Math.random(),
          text: t.text || '',
          completed: !!t.completed
        }));
      } catch (e) {
        console.warn('failed to parse tasks, resetting');
        tasks = [];
      }
    } else {
      // seed with example tasks on first visit
      tasks = [
        { id: Date.now() + 1, text: 'click circle to complete', completed: false },
        { id: Date.now() + 2, text: 'press enter or add', completed: false }
      ];
    }
    saveTasksToStorage();
  }

  function saveTasksToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ---------- render ----------
  function renderTasks() {
    todoList.innerHTML = '';

    const total = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    counterText.textContent = `${total} task${total !== 1 ? 's' : ''}`;
    taskCounterBadge.textContent = total;

    // dynamic theme based on completion ratio
    if (total > 0 && completedCount === total) {
      todoCard.style.setProperty('--accent-soft', '#d9f0e1');
      todoCard.style.setProperty('--accent', '#1e7b4b');
      todoCard.style.setProperty('--task-bg', '#f6fff9');
    } else {
      todoCard.style.setProperty('--accent-soft', '#d3e4f0');
      todoCard.style.setProperty('--accent', '#2b6c9e');
      todoCard.style.setProperty('--task-bg', '#ffffff');
    }

    if (tasks.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'empty-message';
      emptyLi.textContent = '✨ your list is clear · add something';
      todoList.appendChild(emptyLi);
      return;
    }

    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `todo-item ${task.completed ? 'completed' : ''}`;
      li.dataset.id = task.id;

      // checkbox
      const checkbox = document.createElement('div');
      checkbox.className = 'checkbox';
      checkbox.textContent = task.completed ? '✓' : '';
      checkbox.setAttribute('aria-label', task.completed ? 'mark as incomplete' : 'mark as complete');
      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTaskCompletion(task.id);
      });

      // task text (click toggles too)
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;
      span.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTaskCompletion(task.id);
      });

      // delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.innerHTML = '✕';
      delBtn.setAttribute('aria-label', 'delete task');
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTaskById(task.id);
      });

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(delBtn);
      todoList.appendChild(li);
    });
  }

  // ---------- state actions ----------
  function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
      // shake feedback
      taskInput.style.borderColor = '#c25b4b';
      taskInput.style.boxShadow = '0 0 0 4px #f8e1dd';
      setTimeout(() => {
        taskInput.style.borderColor = 'transparent';
        taskInput.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.02), 0 1px 2px rgba(0,0,0,0.03)';
      }, 400);
      return;
    }

    const newTask = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text: text,
      completed: false
    };
    tasks.push(newTask);
    saveTasksToStorage();
    renderTasks();

    taskInput.value = '';
    taskInput.focus();
  }

  function toggleTaskCompletion(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasksToStorage();
      renderTasks();
    }
  }

  function deleteTaskById(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
  }

  function clearAllTasks() {
    if (tasks.length === 0) return;
    tasks = [];
    saveTasksToStorage();
    renderTasks();
  }

  // ---------- event listeners ----------
  addBtn.addEventListener('click', addTask);

  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask();
    }
  });

  clearAllBtn.addEventListener('click', clearAllTasks);

  // ---------- initial load ----------
  loadTasksFromStorage();
  renderTasks();
})();