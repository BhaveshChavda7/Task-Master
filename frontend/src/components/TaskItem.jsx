import { useTasks } from "../context/TaskContext";

function isOverdue(dueDate) {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);
  // due date before today (end of day considered)
  return due.setHours(23, 59, 59, 999) < Date.now();
}

export default function TaskItem({ task }) {
  const { editTask, removeTask } = useTasks();

  async function toggleComplete() {
    try {
      await editTask(task.id, { completed: !task.completed });
    } catch (err) {
      console.error("toggleComplete error", err);
    }
  }

  const overdue = isOverdue(task.dueDate) && !task.completed;

  return (
    <div
      className={`task-item ${task.completed ? "completed" : ""} ${
        overdue ? "overdue" : ""
      }`}
    >
      <div className="left">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={toggleComplete}
        />
        <div className="meta">
          <div className="title">{task.title}</div>
          <div className="sub">
            <span className="badge category">{task.category}</span>
            <span className={`badge priority ${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
            {task.dueDate ? (
              <span className="due">
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </span>
            ) : null}
            {overdue ? <span className="overdueLabel">OVERDUE</span> : null}
          </div>
        </div>
      </div>
      <div className="right">
        <button
          className="btn edit"
          onClick={async () => {
            const newTitle = prompt("Edit title", task.title);
            if (
              newTitle !== null &&
              newTitle.trim() !== "" &&
              newTitle !== task.title
            ) {
              await editTask(task.id, { title: newTitle.trim() });
            }
          }}
        >
          Edit
        </button>
        <button
          className="btn del"
          onClick={() => {
            if (confirm("Delete this task?")) removeTask(task.id);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
