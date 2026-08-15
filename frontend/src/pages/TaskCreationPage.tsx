import { useEffect, useState } from "react";
import { createTask, getSkills } from "../services/api";
import type { Skill } from "../types";
import SubtaskForm, {
  type SubtaskData,
} from "../components/SubtaskForm";
import "./TaskCreationPage.css";

export default function TaskCreationPage() {
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [subtasks, setSubtasks] =   useState<SubtaskData[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    getSkills()
      .then(setSkills)
      .catch(console.error);
  }, []);

  function toggleSkill(skillId: number) {
    setSelectedSkills((current) =>
      current.includes(skillId)
        ? current.filter((id) => id !== skillId)
        : [...current, skillId]
    );
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!title.trim()) {
      setMessage("Task title is required.");
      return;
    }

    if (isCreating) {
        return;
    }

    try {
      setIsCreating(true);
      setMessage("");
      const createdTask = await createTask(
        title,
        selectedSkills
      );

      await createSubtasks(
        subtasks,
        createdTask.id
      );

      setTitle("");
      setSelectedSkills([]);
      setSubtasks([]);
      setShowSubtasks(false);

      setMessage("Task created successfully!");
    } catch (error) {
      setMessage("Failed to create task.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="create-task-page">
        <h1>Create Task</h1>

        <div className="create-task-card">
        <form onSubmit={handleSubmit}>
            
            {/* Task title */}
            <div className="form-group">
            <label className="form-label">
                Task Title
            </label>

            <textarea
                className="task-title-input"
                value={title}
                onChange={(e) =>
                setTitle(e.target.value)
                }
                placeholder="Enter task title..."
            />
            </div>

            {/* Skills */}
            <div className="form-group skills-section">
            <p className="skills-title">
                Required Skills
            </p>

            <div className="skills-list">
                {skills.map((skill) => (
                <label
                    key={skill.id}
                    className="skill-option"
                >
                    <input
                    type="checkbox"
                    checked={selectedSkills.includes(
                        skill.id
                    )}
                    onChange={() =>
                        toggleSkill(skill.id)
                    }
                    />

                    <span>{skill.name}</span>
                </label>
                ))}
            </div>
            </div>

            {/* Subtasks */}
            <div className="subtask-section">
            <p className="subtask-section-title">
                Subtasks
            </p>

            <button
                type="button"
                className="add-subtask-button"
                onClick={() => {
                setShowSubtasks(true);

                setSubtasks((current) => [
                    ...current,
                    {
                    title: "",
                    skillIds: [],
                    subtasks: [],
                    },
                ]);
                }}
            >
                + Add Subtask
            </button>

            {showSubtasks &&
                subtasks.map((subtask, index) => (
                <SubtaskForm
                    key={index}
                    level={1}
                    skills={skills}
                    value={subtask}
                    onChange={(updatedSubtask) => {
                    setSubtasks((current) => {
                        const updated = [...current];

                        updated[index] =
                        updatedSubtask;

                        return updated;
                    });
                    }}
                    onRemove={() => {
                    setSubtasks((current) =>
                        current.filter(
                        (_, i) => i !== index
                        )
                    );
                    }}
                />
                ))}
            </div>

            {/* Submit */}
            <button
                type="submit"
                disabled={isCreating}
                className="create-task-button"
                >
                {isCreating ? (
                    <>
                    <span className="spinner"></span>
                    Creating Task...
                    </>
                ) : (
                    "Create Task"
                )}
            </button>
        </form>

        {message && (
            <p className="message">
            {message}
            </p>
        )}
        </div>
    </div>
  );
}

async function createSubtasks(
  subtasks: SubtaskData[],
  parentTaskId: number
) {
  for (const subtask of subtasks) {
    if (!subtask.title.trim()) {
      continue;
    }

    const createdSubtask = await createTask(
      subtask.title,
      subtask.skillIds,
      parentTaskId
    );

    await createSubtasks(
      subtask.subtasks,
      createdSubtask.id
    );
  }
}