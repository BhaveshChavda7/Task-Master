import "./App.css";
import { TaskProvider } from "./context/TaskContext";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";

function App() {
  return (
    <>
      <TaskProvider>
        <div className="container">
          <header>
            <h1>Task Master ✅</h1>
            <p className="subtitle">
              Advanced task manager — categories, priorities, due dates, filters
              & export
            </p>
          </header>

          <main>
            <TaskForm />
            <TaskList />
          </main>

          <footer>
            <small>Task Master • Local JSON storage on backend</small>
          </footer>
        </div>
      </TaskProvider>
    </>
  );
}

export default App;
