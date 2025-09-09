import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import Filters from "./Filters";
import TaskItem from "./TaskItem";
import { useEffect } from "react";

function applyFilters(tasks, f) {
  return tasks
    .filter((t) => {
      if (f.status === "completed" && !t.completed) return false;
      if (f.status === "pending" && t.completed) return false;
      if (f.category !== "all" && t.category !== f.category) return false;
      if (f.priority !== "all" && t.priority !== f.priority) return false;
      if (
        f.text &&
        !t.title.toLowerCase().includes(f.text.toLowerCase()) &&
        !(t.notes || "").toLowerCase().includes(f.text.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      if (f.sortBy === "priority") {
        const rank = { High: 0, Medium: 1, Low: 2 };
        return (rank[a.priority] || 3) - (rank[b.priority] || 3);
      }
      if (f.sortBy === "dueDate") {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      // created (default) - id timestamp descending (newest first)
      return b.id - a.id;
    });
}

export default function TaskList() {
  const { tasks, loading } = useTasks();
  const [filters, setFilters] = useState({
    text: "",
    status: "all",
    category: "all",
    priority: "all",
    sortBy: "created",
  });

  const [visible, setVisible] = useState([]);
  useEffect(() => {
    setVisible(applyFilters(tasks, filters));
  }, [tasks, filters]);

  // export helpers
  function downloadJSON() {
    const blob = new Blob([JSON.stringify(visible, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCSV() {
    if (!visible.length) return;
    const rows = [
      ["id", "title", "completed", "category", "priority", "dueDate", "notes"],
      ...visible.map((t) => [
        t.id,
        t.title.replace(/"/g, '""'),
        t.completed,
        t.category,
        t.priority,
        t.dueDate || "",
        (t.notes || "").replace(/"/g, '""'),
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="task-list">
      <Filters tasks={tasks} onChange={setFilters} />
      <div className="exports">
        <button onClick={downloadJSON}>Export JSON</button>
        <button onClick={downloadCSV}>Export CSV</button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : visible.length === 0 ? (
        <p className="empty">No tasks found</p>
      ) : (
        visible.map((t) => <TaskItem key={t.id} task={t} />)
      )}
    </div>
  );
}
