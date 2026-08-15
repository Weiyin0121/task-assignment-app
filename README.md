# Task Assignment Application

A full-stack task assignment application built as a take-home assignment.

The application allows users to:

- Create tasks with required skills
- Create nested subtasks
- Assign tasks to developers
- Update task status
- View tasks and their nested subtasks
- Use an LLM to suggest required skills for a task
- Run the complete application using Docker Compose

## Tech Stack

### Frontend

- React
- TypeScript
- Vite

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM

### Database

- PostgreSQL
- Neon PostgreSQL

### AI

- Google Gemini API via `@google/genai`

### Containerization

- Docker
- Docker Compose

---

## Project Structure

```text
task-assignment-app/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── taskRoutes.ts
│   │   │   ├── developerRoutes.ts
│   │   │   └── skillRoutes.ts
│   │   └── ...
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
│
└── docker-compose.yml
```

---

# Getting Started

## Prerequisites

For local development without Docker, install:

- Node.js
- npm
- Google Gemini API key

For Docker deployment, install:

- Docker Desktop
- Docker Compose

---

# Environment Variables

Create a `.env` file inside the `backend` directory.

Example:

```env
DATABASE_URL="your-neon-postgresql-connection-string"
GEMINI_API_KEY="your-gemini-api-key"
PORT=3000
```

Do not commit the `.env` file or API keys to the repository.

The actual environment variable names should match those used by the application.

---

# Running Locally

## 1. Backend

Open a terminal:

```bash
cd backend
npm install
```

Generate the Prisma client:

```bash
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:3000
```

---

## 2. Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

Open the application in a browser:

```text
http://localhost:5173
```

---

# Running with Docker Compose

The solution can be run using Docker Compose.

From the project root:

```bash
docker compose up --build
```

The services are exposed as:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:3000
```

To run in detached mode:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

Stop the application:

```bash
docker compose down
```

## Database

The application uses a Neon-hosted PostgreSQL database rather than a PostgreSQL container.

The backend container receives the database connection string through:

```yaml
env_file:
  - ./backend/.env
```

Therefore, a local PostgreSQL database container is not required for the current setup.

---

# API Endpoints

## Tasks

### Get all tasks

```http
GET /api/tasks
```

Returns tasks together with their required skills, assigned developer and nested subtasks.

### Get a task

```http
GET /api/tasks/:id
```

Returns a task together with its nested subtasks.

### Create a task

```http
POST /api/tasks
```

Creates a task and optionally associates required skills.

Example request:

```json
{
  "title": "Implement User Authentication",
  "skills": [2]
}
```

A task can also be created as a subtask by providing its parent task ID.

Example:

```json
{
  "title": "Implement Login",
  "skills": [2],
  "parentTaskId": 12
}
```

### Update task status

```http
PATCH /api/tasks/:id
```

Updates the status of a task.

### Assign a developer

```http
PATCH /api/tasks/:id/assign
```

Assigns a developer to a task.

### Test LLM integration

```http
GET /api/test-llm
```

Used to verify that the Gemini API integration is working.

---

## Developers

### Get developers

```http
GET /api/developers
```

Returns the available developers and their skills.

---

## Skills

### Get skills

```http
GET /api/skills
```

Returns the available skills.

---

# Task Hierarchy

Tasks support recursive nesting.

For example:

```text
Implement User Authentication
└── Implement Login
    ├── Create Login Form
    └── Implement Authentication API
        └── Add Token Validation
```

There is no fixed nesting depth imposed by the frontend implementation.

The backend stores the hierarchy using `parentTaskId`.

The frontend renders nested tasks recursively.

---

# LLM Skill Suggestion

The application integrates with Google's Gemini API to suggest skills based on the task description.

For example, a task such as:

```text
Build a responsive login page
```

may produce:

```json
{
  "skills": ["Frontend"]
}
```

The suggested skills are then mapped to the application's existing skills.

The Gemini API key is kept on the backend and is not exposed to the frontend.

---

# Frontend

The frontend provides two main views:

## Task List

The task list displays:

- Task title
- Task status
- Required skills
- Assigned developer
- Nested subtasks
- Status update control
- Developer assignment control

Nested subtasks are displayed recursively.

The UI is also designed to be responsive for smaller screen sizes.

## Create Task

The create task page allows users to:

- Enter a task title
- Select required skills
- Add subtasks
- Add nested subtasks
- Select skills for each subtask
- Remove a subtask before submission
- Submit the task hierarchy

A loading indicator is displayed while the task is being created, including while the LLM API is being called.

---

# Database Design

The main entities are:

```text
Developer
Skill
Task
DeveloperSkill
TaskSkill
```

### Developer

Represents a developer who can be assigned to tasks.

### Skill

Represents a skill such as:

```text
Frontend
Backend
```

### DeveloperSkill

Many-to-many relationship between developers and skills.

### Task

Represents a task.

A task can:

- Have required skills
- Be assigned to a developer
- Have a parent task
- Have multiple subtasks

### TaskSkill

Many-to-many relationship between tasks and skills.

---

# Design Decisions

## Prisma ORM

Prisma is used to provide:

- Type-safe database access
- Schema management
- Relationship handling
- Easier development with PostgreSQL

It also makes recursive task queries and task-skill relationships easier to manage.

## React + TypeScript

React is used for the frontend because the UI consists of reusable and stateful components such as task items and recursive subtask forms.

TypeScript provides type safety for API responses, task structures and component props.

## Express

Express provides a lightweight backend API structure with separate route modules for tasks, developers and skills.

## Recursive Task Rendering

Tasks and subtasks are represented as a tree structure.

The frontend uses a recursive `TaskItem` component so that the same component can render tasks at any nesting level.

The subtask creation form follows the same recursive approach.

This avoids hard-coding a maximum number of nesting levels.

## Docker Compose

Docker Compose is used to run the frontend and backend consistently.

The database remains hosted on Neon, while the application containers connect to it through the configured PostgreSQL connection string.

---

# Security / Configuration Notes

- API keys should be stored in environment variables.
- `.env` files should not be committed to GitHub.
- The Gemini API key is only used by the backend.
- Database credentials should not be hard-coded in source files.

---

# Useful Commands

### Install dependencies

```bash
npm install
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Update database schema

```bash
npx prisma db push
```

### Start backend

```bash
npm run dev
```

### Start frontend

```bash
npm run dev
```

### Build Docker images

```bash
docker compose build
```

### Start Docker containers

```bash
docker compose up
```

### Stop Docker containers

```bash
docker compose down
```

---

# Repository

Push the project to a public GitHub repository as required by the assignment.

Before pushing, make sure that secrets such as:

```text
backend/.env
```

are excluded from Git.

A `.gitignore` should include environment files, dependency folders and build output such as:

```text
node_modules/
.env
dist/
```

---

# Notes

The application is intended as a task assignment system demonstrating:

- REST API development
- Relational database modelling
- Recursive task/subtask relationships
- Developer and skill assignment
- React frontend implementation
- LLM integration
- Docker containerization
- API and system documentation
