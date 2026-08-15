const API_BASE_URL = "http://localhost:3000/api";

export async function getTasks() {
  const response = await fetch(`${API_BASE_URL}/tasks`);

  if (!response.ok) {
    throw new Error("Failed to fetch tasks");
  }

  return response.json();
}

export async function getDevelopers() {
  const response = await fetch(`${API_BASE_URL}/developers`);

  if (!response.ok) {
    throw new Error("Failed to fetch developers");
  }

  return response.json();
}


export async function getSkills() {
  const response = await fetch(`${API_BASE_URL}/skills`);

  if (!response.ok) {
    throw new Error("Failed to fetch skills");
  }

  return response.json();
}


export async function createTask(
  title: string,
  skillIds: number[],
  parentTaskId?: number
) {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title,
      skillIds,
      parentTaskId
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create task");
  }

  return response.json();
}

export async function updateTaskStatus(
  taskId: number,
  status: string
) {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "Failed to update task status"
    );
  }

  return response.json();
}

export async function assignTask(
  taskId: number,
  developerId: number
) {
  const response = await fetch(
    `${API_BASE_URL}/tasks/${taskId}/assign`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        developerId,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to assign task");
  }

  return response.json();
}