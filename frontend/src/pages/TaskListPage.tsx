import { useEffect, useState } from "react";
import {
  getTasks,
  getDevelopers,
  updateTaskStatus,
  assignTask,
} from "../services/api";

import type { Task, Developer } from "../types";
import "./TaskListPage.css";

interface TaskItemProps {
  task: Task;
  developers: Developer[];
  onStatusChange: (
    taskId: number,
    status: string
  ) => void;
  onAssign: (
    taskId: number,
    developerId: number
  ) => void;
  level?: number;
}

function getStatusClass(status: string) {
  switch (status) {
    case "To-Do":
      return "status-badge status-pending";

    case "In Progress":
      return "status-badge status-progress";

    case "Done":
      return "status-badge status-done";

    default:
      return "status-badge";
  }
}

function TaskItem({
  task,
  developers,
  onStatusChange,
  onAssign,
  level = 0,
}: TaskItemProps) {
  const hasSubtasks =
    task.subtasks &&
    task.subtasks.length > 0;

  return (
    <div
      className={
        level === 0
          ? "task-card"
          : "subtask-card"
      }
    >
      {/* Task header */}

      <div className="task-header">
        <h2 className="task-title">
          {task.title}
        </h2>

        <span
          className={getStatusClass(
            task.status
          )}
        >
          {task.status}
        </span>
      </div>

      {/* Task information */}

      <div className="task-info">

        {/* Skills */}

        <div>
          <span className="info-label">
            Required skills
          </span>

          <div className="skills">
            {task.skills.length > 0 ? (
              task.skills.map((item) => (
                <span
                  className="skill-badge"
                  key={item.skill.id}
                >
                  {item.skill.name}
                </span>
              ))
            ) : (
              <span>None</span>
            )}
          </div>
        </div>

        {/* Developer */}

        <div>
          <span className="info-label">
            Assigned to
          </span>

          <div>
            {task.developer?.name ??
              "Unassigned"}
          </div>
        </div>
      </div>

      {/* Controls */}

      <div className="task-controls">

        <select
          value={task.status}
          onChange={(e) =>
            onStatusChange(
              task.id,
              e.target.value
            )
          }
        >
          <option value="To-Do">
            To-Do
          </option>

          <option value="In Progress">
            In Progress
          </option>

          <option value="Done">
            Done
          </option>
        </select>

        <select
          value={task.developer?.id ?? ""}
          onChange={(e) => {
            const developerId =
              Number(e.target.value);

            if (developerId) {
              onAssign(
                task.id,
                developerId
              );
            }
          }}
        >
          <option value="">
            Assign developer
          </option>

          {developers.map(
            (developer) => (
              <option
                key={developer.id}
                value={developer.id}
              >
                {developer.name}
              </option>
            )
          )}
        </select>

      </div>

      {/* Subtasks */}

      {hasSubtasks && (
        <div className="subtasks">

          <p className="subtasks-title">
            Subtasks
          </p>

          {task.subtasks!.map(
            (subtask) => (
              <TaskItem
                key={subtask.id}
                task={subtask}
                developers={
                  developers
                }
                onStatusChange={
                  onStatusChange
                }
                onAssign={onAssign}
                level={level + 1}
              />
            )
          )}

        </div>
      )}
    </div>
  );
}

export default function TaskListPage() {
  const [tasks, setTasks] =
    useState<Task[]>([]);

  const [developers, setDevelopers] =
    useState<Developer[]>([]);

  const [loading, setLoading] =
    useState(true);

  async function loadData() {
    try {
      const [
        tasksData,
        developersData,
      ] = await Promise.all([
        getTasks(),
        getDevelopers(),
      ]);

      setTasks(tasksData);
      setDevelopers(developersData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleStatusChange(
    taskId: number,
    status: string
  ) {
    try {
      await updateTaskStatus(
        taskId,
        status
      );

      await loadData();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update task status"
      );
    }
  }

  async function handleAssign(
    taskId: number,
    developerId: number
  ) {
    try {
      await assignTask(
        taskId,
        developerId
      );

      await loadData();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to assign task"
      );
    }
  }

  if (loading) {
    return (
      <div className="loading">
        Loading tasks...
      </div>
    );
  }

  return (
    <div className="task-page">

      <div className="task-page-header">
        <h1>Tasks</h1>

        <p>
          Manage tasks, subtasks,
          skills and assignments
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          No tasks found.
        </div>
      ) : (
        tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            developers={
              developers
            }
            onStatusChange={
              handleStatusChange
            }
            onAssign={
              handleAssign
            }
          />
        ))
      )}

    </div>
  );
}