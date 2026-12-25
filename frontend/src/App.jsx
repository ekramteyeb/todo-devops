import { useEffect, useState } from "react";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo
} from "./api";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadTodos() {
    try {
      const response = await getTodos();
      setTodos(response.data);
      setError("");
    } catch {
      setError("Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function fetchInitialTodos() {
      try {
        const response = await getTodos();
        if (!ignore) {
          setTodos(response.data);
          setError("");
        }
      } catch {
        if (!ignore) {
          setError("Could not connect to the backend.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchInitialTodos();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await createTodo(title.trim());
      setTitle("");
      await loadTodos();
    } catch {
      setError("Could not create todo.");
    }
  }

  async function handleToggle(todo) {
    try {
      await updateTodo(todo._id, !todo.completed);
      await loadTodos();
    } catch {
      setError("Could not update todo.");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTodo(id);
      await loadTodos();
    } catch {
      setError("Could not delete todo.");
    }
  }

  const completedCount = todos.filter((todo) => todo.completed).length;
  const remainingCount = todos.length - completedCount;

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">✓</span>
          <span>taskflow</span>
        </a>
        <div className="topbar-right">
          <span className="online-dot" />
          <span>Workspace</span>
          <span className="avatar">T</span>
        </div>
      </header>

      <div className="dashboard">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
            <h1>Make space for<br />what matters.</h1>
            <p className="welcome-copy">
              A little progress each day adds up to big results.
            </p>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-circle circle-one" />
            <div className="art-circle circle-two" />
            <div className="art-check">✓</div>
            <span className="art-sparkle sparkle-one">✦</span>
            <span className="art-sparkle sparkle-two">✧</span>
          </div>
        </section>

        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card stat-total">
            <div className="stat-icon">▤</div>
            <p className="stat-label">Total tasks</p>
            <p className="stat-number">{todos.length}</p>
            <p className="stat-note">All your tasks in one place</p>
          </article>
          <article className="stat-card stat-active">
            <div className="stat-icon">◷</div>
            <p className="stat-label">In progress</p>
            <p className="stat-number">{remainingCount}</p>
            <p className="stat-note">One step at a time</p>
          </article>
          <article className="stat-card stat-done">
            <div className="stat-icon">✓</div>
            <p className="stat-label">Completed</p>
            <p className="stat-number">{completedCount}</p>
            <p className="stat-note">Look at you go!</p>
          </article>
        </section>

        <section className="tasks-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">STAY ON TRACK</p>
              <h2>Your tasks</h2>
            </div>
            <span className="task-total">{todos.length} total</span>
          </div>

          <form className="add-form" onSubmit={handleAdd}>
            <span className="input-plus">＋</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What would you like to get done?"
              aria-label="New task"
            />
            <button type="submit" className="add-button">
              Add task <span>→</span>
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          <div className="task-toolbar">
            <div className="filter-tabs" aria-label="Filter tasks">
              {["all", "active", "completed"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-tab ${filter === item ? "selected" : ""}`}
                  onClick={() => setFilter(item)}
                >
                  {item === "all" ? "All tasks" : item === "active" ? "In progress" : "Completed"}
                </button>
              ))}
            </div>
            <span className="task-hint">Click a task to mark it done</span>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">◌</div>
              <h3>Loading your tasks...</h3>
              <p>Getting everything ready for you.</p>
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{filter === "completed" ? "✓" : "✦"}</div>
              <h3>
                {filter === "completed"
                  ? "Nothing completed yet"
                  : filter === "active"
                    ? "You're all caught up!"
                    : "A fresh start"}
              </h3>
              <p>
                {filter === "completed"
                  ? "Complete a task and it will show up here."
                  : filter === "active"
                    ? "No active tasks. Enjoy the breathing room."
                    : "Add your first task above and make today count."}
              </p>
            </div>
          ) : (
            <ul className="task-list">
              {filteredTodos.map((todo) => (
                <li className={`task-item ${todo.completed ? "is-completed" : ""}`} key={todo._id}>
                  <button
                    type="button"
                    className="task-check"
                    onClick={() => handleToggle(todo)}
                    aria-label={todo.completed ? "Mark task as active" : "Mark task as completed"}
                  >
                    {todo.completed ? "✓" : ""}
                  </button>
                  <span className="task-title" onClick={() => handleToggle(todo)}>
                    {todo.title}
                  </span>
                  <span className={`task-status ${todo.completed ? "status-done" : "status-active"}`}>
                    {todo.completed ? "Completed" : "In progress"}
                  </span>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(todo._id)}
                    aria-label={`Delete ${todo.title}`}
                    title="Delete task"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>Made for focus. Built for progress.</span>
          <span> TASKFLOW <span className="footer-dot">•</span> DEVOPS PROJECT</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
