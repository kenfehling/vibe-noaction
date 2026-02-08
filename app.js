const STORAGE_KEY = "task-tide.todos.v1";

class TodoApp extends HTMLElement {
  constructor() {
    super();
    this.todos = [];
    this.filter = "all";
    this.nextId = 1;
  }

  connectedCallback() {
    this.load();
    this.render();
    this.addEventListeners();
  }

  addEventListeners() {
    this.addEventListener("submit", (event) => {
      if (event.target.matches(".todo-form")) {
        event.preventDefault();
        const input = this.querySelector(".todo-input");
        const text = input.value.trim();

        if (!text) return;

        this.todos.unshift({
          id: this.nextId++,
          text,
          done: false
        });

        input.value = "";
        this.saveAndRender();
      }
    });

    this.addEventListener("change", (event) => {
      const checkbox = event.target;
      if (!checkbox.matches(".todo-check")) return;

      const id = Number(checkbox.dataset.id);
      const todo = this.todos.find((item) => item.id === id);
      if (!todo) return;

      todo.done = checkbox.checked;
      this.saveAndRender();
    });

    this.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;

      if (button.matches(".delete-btn")) {
        const id = Number(button.dataset.id);
        this.todos = this.todos.filter((item) => item.id !== id);
        this.saveAndRender();
        return;
      }

      if (button.matches(".filter-btn")) {
        this.filter = button.dataset.filter;
        this.render();
        return;
      }

      if (button.matches(".clear-btn")) {
        this.todos = this.todos.filter((item) => !item.done);
        this.saveAndRender();
      }
    });
  }

  get visibleTodos() {
    if (this.filter === "active") {
      return this.todos.filter((todo) => !todo.done);
    }
    if (this.filter === "completed") {
      return this.todos.filter((todo) => todo.done);
    }
    return this.todos;
  }

  get itemsLeft() {
    return this.todos.filter((todo) => !todo.done).length;
  }

  saveAndRender() {
    this.save();
    this.render();
  }

  save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        todos: this.todos,
        nextId: this.nextId
      })
    );
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.todos)) return;

      this.todos = parsed.todos.filter(
        (item) =>
          typeof item.id === "number" &&
          typeof item.text === "string" &&
          typeof item.done === "boolean"
      );

      const fallbackNext = this.todos.reduce(
        (max, todo) => Math.max(max, todo.id),
        0
      ) + 1;

      this.nextId =
        typeof parsed.nextId === "number" && parsed.nextId > fallbackNext
          ? parsed.nextId
          : fallbackNext;
    } catch {
      this.todos = [];
      this.nextId = 1;
    }
  }

  renderTodos() {
    if (this.visibleTodos.length === 0) {
      return `<li class="empty">No tasks in this view.</li>`;
    }

    return this.visibleTodos
      .map(
        (todo) => `
          <li class="todo-item ${todo.done ? "done" : ""}">
            <input
              class="todo-check"
              type="checkbox"
              data-id="${todo.id}"
              ${todo.done ? "checked" : ""}
              aria-label="Toggle task completion"
            />
            <span class="todo-label">${escapeHtml(todo.text)}</span>
            <button
              class="delete-btn"
              type="button"
              data-id="${todo.id}"
              aria-label="Delete task"
            >
              Delete
            </button>
          </li>
        `
      )
      .join("");
  }

  renderFilterButton(name, label) {
    return `
      <button
        class="filter-btn ${this.filter === name ? "active" : ""}"
        type="button"
        data-filter="${name}"
      >
        ${label}
      </button>
    `;
  }

  render() {
    const completedCount = this.todos.length - this.itemsLeft;
    const itemLabel = this.itemsLeft === 1 ? "item" : "items";

    this.innerHTML = `
      <main class="app">
        <header class="title-row">
          <div>
            <h1 class="title">Task Tide</h1>
            <p class="subtitle">A build-free Web Components todo app.</p>
          </div>
        </header>

        <form class="todo-form" autocomplete="off">
          <input
            class="todo-input"
            type="text"
            name="todo"
            maxlength="180"
            placeholder="What needs to get done?"
            aria-label="New todo task"
            required
          />
          <button class="add-btn" type="submit">Add Task</button>
        </form>

        <ul class="todo-list">${this.renderTodos()}</ul>

        <footer class="footer">
          <span class="count">${this.itemsLeft} ${itemLabel} left</span>
          <div class="filters">
            ${this.renderFilterButton("all", "All")}
            ${this.renderFilterButton("active", "Active")}
            ${this.renderFilterButton("completed", "Completed")}
          </div>
          <button
            class="clear-btn"
            type="button"
            ${completedCount === 0 ? "disabled" : ""}
          >
            Clear Completed (${completedCount})
          </button>
        </footer>
      </main>
    `;
  }
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

customElements.define("todo-app", TodoApp);
