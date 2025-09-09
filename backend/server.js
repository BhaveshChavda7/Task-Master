import express from "express";
import path, { resolve } from "path";
import cors from "cors";
import fs from "fs";
import { fileURLToPath } from "url";
import { rejects } from "assert";
import { title } from "process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;
const filePath = path.join(__dirname, "tasks.json");
// const filePath = path.resolve("backend/tasks.json");

app.use(cors());
app.use(express.json());

//Utility : read tasks
const readTasks = () =>
  new Promise((resolve, reject) => {
    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) return reject(err);
      try {
        // If file is empty, return empty array
        const tasks = data.trim() ? JSON.parse(data) : [];
        resolve(tasks);
      } catch (e) {
        reject(e);
      }
    });
  });


//Utility : write tasks
const writeTasks = (tasks) => {
  new Promise((resolve, reject) => {
    fs.writeFile(filePath, JSON.stringify(tasks, null, 2), (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
};

// GET /tasks
// Supports query FileSystemWritableFileStream
// - status (completed | pending)
// - category (string)
// - sortBy (priority|dueDate)

//Read Tasks
app.get("/tasks", async (req, res) => {
  try {
    let tasks = await readTasks();
    //Filtering
    if (req.query.status) {
      if (req.query.status === "completed") {
        tasks = tasks.filter((t) => t?.completed);
      } else if (req.query.status === "pending") {
        tasks = tasks.filter((t) => !t.completed);
      }
    }

    if (req.query.category) {
      tasks = tasks.filter(
        (t) => t.category?.toLowerCase() === req.query.category.toLowerCase()
      );
    }

    // Sorting
    if (req.query.sortBy === "priority") {
      const priorityOrder = { High: 1, Medium: 2, Low: 3 };
      tasks.sort(
        (a, b) =>
          (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4)
      );
    } else if (req.query.sortBy === "dueDate") {
      tasks.sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0));
    }

    res.json(tasks);
  } catch (error) {
    console.error("❌ Error reading tasks:", err);
    res.status(500).json({ error: "Failed to load tasks" });
  }
  //   fs.readFile(filePath, (err, data) => {
  //     console.log(data);

  //     if (err) return res.status(500).json({ error: "Failed to read file" });
  //     res.json(JSON.parse(data));
  //   });
});

//Add Task
app.post("/tasks", async (req, res) => {
  try {
    const newTask = {
      id: Date.now(),
      title: req.body.title,
      completed: false,
      category: req.body.category || "General",
      priority: req.body.priority || "Low",
      dueDate: req.body.dueDate || null,
    };
    const tasks = await readTasks();
    tasks.push(newTask);
    await writeTasks(tasks);

    res.json(newTask);
  } catch (error) {
    console.error("❌ Error adding task:", err);
    res.status(500).json({ error: "Failed to save task" });
  }
  //   fs.readFile(filePath, (err, data) => {
  //     if (err) return res.status(500).json({ error: "Failed to read file" });
  //     const tasks = JSON.parse(data);
  //     tasks.push(newTask);
  //     fs.writeFile(filePath, JSON.stringify(tasks, null, 2), (err) => {
  //       if (err) return res.status(500).json({ error: "Failed to save Tasks" });
  //       res.json(newTask);
  //     });
  //   });
});

//Update Task
app.put("/tasks/:id", async (req, res) => {
  const taskId = parseInt(req.params.id);

  try {
    let tasks = await readTasks();
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, ...req.body } : task
    );
    await writeTasks(tasks);
    res.json({ success: true, message: "Update Task Successfully" });
  } catch (error) {
    console.error("❌ Error updating task:", err);
    res.status(500).json({ error: "Failed to update task", errorMsg: error });
  }
  //   fs.readFile(filePath, (err, data) => {
  //     if (err) return res.status(500).json({ error: "Faild to read file" });
  //     let tasks = JSON.parse(data);
  //     tasks = tasks.map((task) =>
  //       task.id === taskId ? { ...task, ...req.body } : task
  //     );
  //     fs.writeFile(filePath, JSON.stringify(tasks, null, 2), (err) => {
  //       if (err) return res.status(500).json({ error: "Failed to update task" });
  //       res.json({ success: true });
  //     });
  //   });
});

//Delete Task
app.delete("/tasks/:id", async (req, res) => {
  const taskId = parseInt(req.params.id);
  try {
    let tasks = await readTasks();
    tasks = tasks.filter((task) => task.id !== taskId);
    await writeTasks(tasks);
    res.json({ success: true, msg: "Task Deleted Successfully" });
  } catch (error) {
    console.error("❌ Error deleting task:", err);
    res.status(500).json({ error: "Failed to delete task", errorMsg: err });
  }
  //   fs.readFile(filePath, (err, data) => {
  //     if (err) return res.status(500).json({ error: "Failed to read file" });

  //     let tasks = JSON.parse(data);
  //     tasks = tasks.filter((task) => task.id !== taskId);

  //     fs.writeFile(filePath, JSON.stringify(tasks, null, 2), (err) => {
  //       if (err) return res.status(500).json({ error: "failed to delete task" });
  //       res.json({ success: true });
  //     });
  //   });
});

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
