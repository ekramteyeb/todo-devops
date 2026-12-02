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
      await createTodo(title);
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

  return (
    <main className="container">
      <h1>MY TODO APP</h1>
      <p className="subtitle">
        Learn DevOps by building something real.
      </p>

      <form onSubmit={handleAdd}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
        />
        <button type="submit">Add Todo</button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <li key={todo._id}>
              <span
                className={todo.completed ? "completed" : ""}
                onClick={() => handleToggle(todo)}
              >
                {todo.completed ? "✓ " : "○ "}
                {todo.title}
              </span>

              <button
                className="delete"
                onClick={() => handleDelete(todo._id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="count">
        {todos.filter((todo) => !todo.completed).length} tasks remaining
      </p>
    </main>
  );
}

export default App;
