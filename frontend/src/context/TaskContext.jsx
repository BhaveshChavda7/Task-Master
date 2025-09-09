import { useEffect } from "react";
import { useContext } from "react";
import { createContext } from "react";
import { createTask, deleteTask, getTasks, updateTask } from "../api";
import { useState } from "react";
import * as api from "../api";

const TaskContext = createContext();

export const useTasks = () => useContext(TaskContext);
export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Load tasks error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // poll every 2 minutes to pick up external changes (optional)
    const id = setInterval(load, 12000);
    return () => clearInterval(id);
  }, []);

  const addTask = async (task) => {
    const created = await createTask(task);
    setTasks((prev) => [...prev, created]);
    return created;
  };

  const editTask = async (id, updates) => {
    await api.updateTask(id, updates);
    setTasks((prev) =>
      prev.map((t) => (t?.id === id ? { ...t, ...updates } : t))
    );
  };

  const removeTask = async (id) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t?.id !== id));
  };

  return (
    <TaskContext.Provider
      value={{ tasks, loading, addTask, editTask, removeTask }}
    >
      {children}
    </TaskContext.Provider>
  );
};
