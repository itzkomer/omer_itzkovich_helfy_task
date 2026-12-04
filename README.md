# Helfy Task Manager

A full-stack task manager built with React and Express. Tasks are browsed in a custom infinite animated carousel and managed through a REST API with in-memory storage.

![Screenshot](docs/desktop.png)

## Tech stack

- **Frontend:** React (functional components + hooks), Vite, plain CSS, Fetch API
- **Backend:** Node.js, Express, cors
- **Storage:** in-memory array (data resets when the server restarts)

## Project structure

```
├── backend/
│   ├── server.js   
│   ├── routes/tasks.js     
│   └── middleware/
│       ├── validation.js   
│       └── errorHandler.js  
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/     
│       ├── services/taskService.js 
│       ├── styles/
│       ├── App.js
│       └── index.js
├── docs/
└── README.md
```

## Setup and run

Requires Node.js 18+. 
Start the backend first.

**Backend** (http://localhost:4000)

```bash
cd backend
npm install
npm start
```

**Frontend** (http://localhost:3000), in a second terminal

```bash
cd frontend
npm install
npm start
```

## API documentation

Base URL: `http://localhost:4000/api/tasks`

| Method | Endpoint | Description | Success |
| ------ | -------- | ----------- | ------- |
| GET | `/api/tasks` | Get all tasks | 200 |
| POST | `/api/tasks` | Create a task | 201 |
| PUT | `/api/tasks/:id` | Update a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 |
| PATCH | `/api/tasks/:id/toggle` | Toggle completion | 200 |

**Task model**

```js
{ id: number, title: string, description: string,
  completed: boolean, createdAt: Date, priority: 'low' | 'medium' | 'high' }
```

**Validation rules**

- `title`: required, trimmed, 1–100 characters
- `description`: optional string (defaults to `""`)
- `priority`: `low`, `medium` or `high`
- `id`: positive integer

**Errors** return JSON like `{ "error": "message" }`: `400` for invalid input or id, `404` for a missing task or unknown route, `500` for unexpected errors.

**Example**

```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Write README","priority":"high"}'
```

```json
{
  "id": 1,
  "title": "Write README",
  "description": "",
  "completed": false,
  "createdAt": "2026-12-04T10:00:00.000Z",
  "priority": "high"
}
```

## Design decisions and assumptions

- **In-memory storage:** per the assignment, there is no database, so tasks are lost on server restart.
- **One form for create and edit**, prepopulated when editing.


## Time spent

| Part | Time |
| ---- | ---- |
| Backend API |2 hours|
| Frontend core features |45 mins|
| Carousel |20 mins|
| Styling and polish |20 mins|
| Testing and debugging |30 mins|
| README |5 mins|
