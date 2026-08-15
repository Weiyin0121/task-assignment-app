import { useState } from "react";
import TaskListPage from "./pages/TaskListPage";
import TaskCreationPage from "./pages/TaskCreationPage";
import "./App.css";

function App() {
  const [page, setPage] = useState<"list" | "create">("list");

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1 className="app-title">Task Manager</h1>
            <p className="app-subtitle">
              Manage tasks, subtasks and developers
            </p>
          </div>

          <nav className="app-nav">
            <button
              className={`nav-button ${
                page === "list" ? "active" : ""
              }`}
              onClick={() => setPage("list")}
            >
              Task List
            </button>

            <button
              className={`nav-button ${
                page === "create" ? "active" : ""
              }`}
              onClick={() => setPage("create")}
            >
              + Create Task
            </button>
          </nav>
        </div>
      </header>

      <main className="app-content">
        {page === "list" ? (
          <TaskListPage />
        ) : (
          <TaskCreationPage />
        )}
      </main>
    </div>
  );
}

export default App;