import { useState } from "react";
import { useTasks } from "../context/TaskContext";

const CATEGORIES = ["General", "Work", "Personal", "Study", "Errand"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function TaskForm() {
  const { addTask } = useTasks();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await addTask({
        title: title.trim(),
        category,
        priority,
        dueDate: dueDate || null,
        notes,
        completed: false,
      });
      setTitle("");
      setNotes("");
      setDueDate("");
      setPriority("Medium");
      setCategory("General");
    } catch (error) {
      console.error("Add task failed:", err);
      alert("Failed to add task");
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
      <input
        className="input title"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="row">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>
      <textarea
        placeholder="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="row actions">
        <button disabled={loading} type="submit">
          Add Task
        </button>
      </div>{" "}
    </form>
  );
}
