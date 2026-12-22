import axios from "axios";

const API = axios.create({
  baseURL: "/"
});

export const getTodos = () => API.get("/api/todos");

export const createTodo = (title) =>
  API.post("/api/todos", { title });

export const updateTodo = (id, completed) =>
  API.put(`/api/todos/${id}`, { completed });

export const deleteTodo = (id) =>
  API.delete(`/api/todos/${id}`);
