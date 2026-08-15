import { Router } from "express";
import prisma from "../lib/prisma";
import { identifySkills } from "../services/llmService";

const router = Router();

/**
 * GET /api/tasks
 * Get all tasks
 */
router.get("/", async (req, res) => {
  try {
    // Only get top-level tasks
    const tasks = await prisma.task.findMany({
      where: {
        parentTaskId: null,
      },
      orderBy: {
        id: "desc",
      },
    });

    // Build the complete nested task tree
    const tasksWithSubtasks = await Promise.all(
      tasks.map((task) =>
        getTaskWithSubtasks(task.id)
      )
    );

    res.json(
      tasksWithSubtasks.filter(
        (task): task is TaskWithSubtasks =>
          task !== null
      )
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve tasks",
    });
  }
});

/**
 * POST /api/tasks
 * Create a new task
 */
router.post("/", async (req, res) => {
  try {
    const { title, skillIds, parentTaskId } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Title is required",
      });
    }

    // If this is a subtask, make sure the parent exists
    if (parentTaskId !== undefined && parentTaskId !== null) {
      const parentTask = await prisma.task.findUnique({
        where: {
          id: Number(parentTaskId),
        },
      });

      if (!parentTask) {
        return res.status(404).json({
          message: "Parent task not found",
        });
      }
    }

    let finalSkillIds: number[] = skillIds;

    // If no skills were specified,
    // use the LLM to identify the required skills.
    if (finalSkillIds.length === 0) {
      const identifiedSkills = await identifySkills(title);

      console.log(
        "LLM identified skills:",
        identifiedSkills
      );

      if (identifiedSkills.length > 0) {
        const skills = await prisma.skill.findMany({
          where: {
            name: {
              in: identifiedSkills,
            },
          },
        });

        finalSkillIds = skills.map(
          (skill) => skill.id
        );
      }
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        status: "To-Do",

        ...(parentTaskId !== undefined &&
          parentTaskId !== null && {
            parentTask: {
              connect: {
                id: Number(parentTaskId),
              },
            },
        }),

        skills: {
          create: (finalSkillIds).map((skillId: number) => ({
            skill: {
              connect: {
                id: skillId,
              },
            },
          })),
        },
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },

        parentTask: true,
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create task",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await getTaskWithSubtasks(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get task",
    });
  }
});

type TaskWithSubtasks = {
  id: number;
  title: string;
  status: string;
  developerId: number | null;
  parentTaskId: number | null;
  createdAt: Date;
  updatedAt: Date;
  skills: {
    taskId: number;
    skillId: number;
    skill: {
      id: number;
      name: string;
    };
  }[];
  developer: {
    id: number;
    name: string;
  } | null;
  subtasks: TaskWithSubtasks[];
};

async function getTaskWithSubtasks(
  taskId: number
): Promise<TaskWithSubtasks | null> {
  const task = await prisma.task.findUnique({
    where: {
      id: taskId,
    },
    include: {
      skills: {
        include: {
          skill: true,
        },
      },
      developer: true,
    },
  });

  if (!task) {
    return null;
  }

  const subtasks = await prisma.task.findMany({
    where: {
      parentTaskId: taskId,
    },
    include: {
      skills: {
        include: {
          skill: true,
        },
      },
      developer: true,
    },
  });

  const nestedSubtasks = await Promise.all(
    subtasks.map((subtask) =>
      getTaskWithSubtasks(subtask.id)
    )
  );

  return {
    ...task,
    subtasks: nestedSubtasks.filter(
      (subtask): subtask is TaskWithSubtasks =>
        subtask !== null
    ),
  };
}

router.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const validStatuses = [
      "To-Do",
      "In Progress",
      "Done",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const existingTask = await prisma.task.findUnique({
      where: { id },
      include: {
        subtasks: true,
    },
    });

    if (!existingTask) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (status === "Done") {
        const incompleteSubtasks = existingTask.subtasks.filter(
            (subtask) => subtask.status !== "Done"
        );

        if (incompleteSubtasks.length > 0) {
            return res.status(400).json({
            message:
                "Task cannot be marked as Done until all subtasks are Done.",
            });
        }
    }

    const task = await prisma.task.update({
      where: { id },
      data: {
        status,
      },
    });

    res.json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update task",
    });
  }
});

router.patch("/:id/assign", async (req, res) => {
  try {
    const taskId = Number(req.params.id);
    const { developerId } = req.body;

    if (Number.isNaN(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    if (!developerId || Number.isNaN(Number(developerId))) {
      return res.status(400).json({
        message: "Valid developerId is required",
      });
    }

    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const developer = await prisma.developer.findUnique({
      where: {
        id: Number(developerId),
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    if (!developer) {
      return res.status(404).json({
        message: "Developer not found",
      });
    }

    const requiredSkillIds = task.skills.map(
      (taskSkill) => taskSkill.skillId
    );

    const developerSkillIds = developer.skills.map(
      (developerSkill) => developerSkill.skillId
    );

    const hasRequiredSkills = requiredSkillIds.every(
      (skillId) => developerSkillIds.includes(skillId)
    );

    if (!hasRequiredSkills) {
      return res.status(400).json({
        message: "Developer does not have the required skills for this task",
      });
    }

    const updatedTask = await prisma.task.update({
      where: {
        id: taskId,
      },
      data: {
        developer: {
          connect: {
            id: Number(developerId),
          },
        },
      },
      include: {
        developer: true,
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to assign task",
    });
  }
});

export default router;