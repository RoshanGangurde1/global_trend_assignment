# Task Manager

A full-stack Task Manager application built with **React** (frontend) and **Node.js + Express** (backend).

---

## Project Structure

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express app entry point
│   │   ├── routes/tasks.js       # Route definitions
│   │   ├── controllers/tasks.js  # Request handlers & validation
│   │   ├── store/tasks.js        # In-memory data store
│   │   └── middleware/
│   │       └── errorHandler.js   # Global error handler
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx              # React entry point
│   │   └── App.jsx               # Full application component
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

---

## Setup & Running

### 1. Backend

```bash
cd backend
npm install
npm start
```

The API will be available at **http://localhost:4000**

For development with auto-reload:
```bash
npm run dev
```

### 2. Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:3000**

---

## API Reference

| Method | Endpoint       | Description         |
|--------|---------------|---------------------|
| GET    | /tasks        | Get all tasks       |
| POST   | /tasks        | Create a new task   |
| PATCH  | /tasks/:id    | Update a task       |
| DELETE | /tasks/:id    | Delete a task       |

### POST /tasks — Request body
```json
{ "title": "My task title" }
```

### PATCH /tasks/:id — Request body (any combination)
```json
{ "completed": true }
{ "title": "Updated title" }
{ "completed": false, "title": "Updated title" }
```

### Response format
```json
{ "success": true, "data": { "id": "...", "title": "...", "completed": false, "createdAt": "..." } }
```

---

## Features

### Core
- View all tasks
- Add a new task
- Mark a task as complete / incomplete
- Delete a task
- Loading and error states throughout

### Bonus
- Filter tasks by All / Active / Done
- Edit an existing task's title inline
- Seeded with example tasks on first run

---

## Assumptions & Trade-offs

- **In-memory storage**: Tasks are stored in memory (no database). This keeps setup frictionless for a 1–2 hour exercise, but data resets on server restart. Adding file-based persistence (e.g. `fs.writeFileSync`) or SQLite would be a straightforward next step.

- **Single-file React component**: The entire frontend lives in `App.jsx` for simplicity and reviewability. In a larger codebase I'd split it into `components/`, `hooks/`, and `api/` directories.

- **No auth**: Authentication is out of scope for this exercise.

- **Vite over CRA**: Vite is the current standard for new React projects — faster dev server, leaner output.

- **Inline styles**: Used to keep the project dependency-free and self-contained. A real project would use Tailwind CSS or CSS Modules.
