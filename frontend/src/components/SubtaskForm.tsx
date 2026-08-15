import type { Skill } from "../types";
import "./SubtaskForm.css";

export interface SubtaskData {
  title: string;
  skillIds: number[];
  subtasks: SubtaskData[];
}

interface SubtaskFormProps {
  level: number;
  value: SubtaskData;
  skills: Skill[];
  onChange: (value: SubtaskData) => void;
  onRemove?: () => void;
}



export default function SubtaskForm({
  level,
  value,
  skills,
  onChange,
  onRemove,
}: SubtaskFormProps) {
  function updateTitle(title: string) {
    onChange({
      ...value,
      title,
    });
  }

  function addSubtask() {
    onChange({
      ...value,
      subtasks: [
        ...value.subtasks,
        {
          title: "",
          skillIds: [],
          subtasks: [],
        },
      ],
    });
  }

  function updateSubtask(
    index: number,
    subtask: SubtaskData
  ) {
    const updatedSubtasks = [...value.subtasks];

    updatedSubtasks[index] = subtask;

    onChange({
      ...value,
      subtasks: updatedSubtasks,
    });
  }

  function removeSubtask(index: number) {
    const updatedSubtasks = value.subtasks.filter(
      (_, i) => i !== index
    );

    onChange({
      ...value,
      subtasks: updatedSubtasks,
    });
  }

  function toggleSkill(skillId: number) {
    const skillIds = value.skillIds.includes(skillId)
        ? value.skillIds.filter(
            (id) => id !== skillId
        )
        : [...value.skillIds, skillId];

    onChange({
        ...value,
        skillIds,
    });
  }

  return (
    <div
        className="subtask-container"
        style={{
        marginLeft: `${Math.min(level, 4) * 30}px`,
        }}
    >
        <div className="subtask-content">
        <label className="subtask-label">
            Subtask
        </label>

        <input
            type="text"
            className="subtask-title-input"
            value={value.title}
            onChange={(e) =>
            updateTitle(e.target.value)
            }
            placeholder="Enter subtask title..."
        />

        {/* Skills */}
        <div className="subtask-skills">
            <p className="subtask-skills-title">
            Required Skills
            </p>

            <div className="subtask-skills-list">
            {skills.map((skill) => (
                <label
                key={skill.id}
                className="subtask-skill-option"
                >
                <input
                    type="checkbox"
                    checked={value.skillIds.includes(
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

        {/* Actions */}
        <div className="subtask-actions">
            {onRemove && (
            <button
                type="button"
                className="subtask-remove-button"
                onClick={onRemove}
            >
                Remove
            </button>
            )}

            <button
            type="button"
            className="subtask-add-button"
            onClick={addSubtask}
            >
            + Add Subtask
            </button>
        </div>
        </div>

        {/* Nested subtasks */}
        {value.subtasks.map(
        (subtask, index) => (
            <SubtaskForm
            key={index}
            level={level + 1}
            value={subtask}
            skills={skills}
            onChange={(updatedSubtask) =>
                updateSubtask(
                index,
                updatedSubtask
                )
            }
            onRemove={() =>
                removeSubtask(index)
            }
            />
        )
        )}
    </div>
  );
}