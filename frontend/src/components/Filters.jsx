import React, { useEffect, useMemo, useState } from "react";

const defaultFilters = {
  text: "",
  status: "all", // all | completed | pending
  category: "all",
  priority: "all",
  sortBy: "created" // created | priority | dueDate
};

export default function Filters({ tasks, onChange }) {
  const [filters, setFilters] = useState(() => {
    try {
      const saved = localStorage.getItem("tm_filters");
      return saved ? JSON.parse(saved) : defaultFilters;
    } catch {
      return defaultFilters;
    }
  });

  useEffect(() => {
    localStorage.setItem("tm_filters", JSON.stringify(filters));
    onChange(filters);
  }, [filters, onChange]);

  const categories = useMemo(() => {
    const set = new Set(tasks.map(t => t.category || "General"));
    return ["all", ...Array.from(set)];
  }, [tasks]);

  return (
    <div className="filters">
      <input placeholder="Search..." value={filters.text}
        onChange={e => setFilters(f => ({...f, text: e.target.value}))} />

      <select value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value}))}>
        <option value="all">All</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
      </select>

      <select value={filters.category} onChange={e => setFilters(f => ({...f, category: e.target.value}))}>
        <option value="all">All categories</option>
        {categories.filter(c => c !== "all").map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      <select value={filters.priority} onChange={e => setFilters(f => ({...f, priority: e.target.value}))}>
        <option value="all">All priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <select value={filters.sortBy} onChange={e => setFilters(f => ({...f, sortBy: e.target.value}))}>
        <option value="created">Sort: Created (default)</option>
        <option value="priority">Sort: Priority (High → Low)</option>
        <option value="dueDate">Sort: Due Date (soonest)</option>
      </select>
    </div>
  );
}
