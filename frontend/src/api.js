import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000"
});

export const getTodos = () => API.get("/api/todos");

export const createTodo = (title) =>
  API.post("/api/todos", { title });

export const updateTodo = (id, completed) =>
  API.put(`/api/todos/${id}`, { completed });

export const deleteTodo = (id) =>
  API.delete(`/api/todos/${id}`);