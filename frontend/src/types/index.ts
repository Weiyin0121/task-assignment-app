export interface Skill {
  id: number;
  name: string;
}

export interface Developer {
  id: number;
  name: string;
  skills: {
    skill: Skill;
  }[];
}

export interface Task {
  id: number;
  title: string;
  status: string;
  developer?: Developer | null;
  parentTaskId: number | null;
  skills: {
    taskId: number;
    skillId: number;
    skill: Skill;
  }[];
  subtasks: Task[];
}