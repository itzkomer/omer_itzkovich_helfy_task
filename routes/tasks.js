'use strict';

const express = require('express');
const { validateTaskId, validateTaskPayload } = require('../middleware/validation');

const router = express.Router();

/**
 * In-memory store. The assignment explicitly rules out a database, so the
 * array lives for as long as the process does and resets on restart.
 */
const seed = [
  {
    title: 'Design the task carousel',
    description:
      'Infinite horizontal carousel with a centred active card and dimmed neighbours on both sides.',
    priority: 'high',
    completed: true,
  },
  {
    title: 'Wire up the Express API',
    description: 'Five REST endpoints with validation middleware and a central error handler.',
    priority: 'high',
    completed: false,
  },
  {
    title: 'Add priority colour tokens',
    description: 'Green for low, orange for medium, red for high - driven by CSS variables.',
    priority: 'medium',
    completed: false,
  },
  {
    title: 'Write the README',
    description: 'Setup steps, API documentation and the reasoning behind the carousel algorithm.',
    priority: 'medium',
    completed: false,
  },
  {
    title: 'Check responsive breakpoints',
    description: 'Neighbour peek shrinks on tablet and becomes a narrow sliver on mobile.',
    priority: 'low',
    completed: false,
  },
  {
    title: 'Water the office plant',
    description: '',
    priority: 'low',
    completed: true,
  },
];

let nextId = 1;
let tasks = seed.map((task, index) => ({
  id: nextId++,
  title: task.title,
  description: task.description,
  completed: task.completed,
  // Spread the seed timestamps over the last few days so the UI shows variety.
  createdAt: new Date(Date.now() - (seed.length - index) * 36e5),
  priority: task.priority,
}));

const findTaskIndex = (id) => tasks.findIndex((task) => task.id === id);

const taskNotFound = (res, id) =>
  res.status(404).json({ error: `Task with id ${id} was not found.` });

/** GET /api/tasks - list every task. */
router.get('/', (req, res) => {
  res.status(200).json(tasks);
});

/** POST /api/tasks - create a task. The server owns id, createdAt and completed. */
router.post('/', validateTaskPayload, (req, res) => {
  const { title, description, priority } = req.validTask;

  const task = {
    id: nextId++,
    title,
    description,
    completed: false,
    createdAt: new Date(),
    priority,
  };

  tasks.push(task);
  res.status(201).json(task);
});

/** PUT /api/tasks/:id - replace the editable fields of an existing task. */
router.put('/:id', validateTaskId, validateTaskPayload, (req, res) => {
  const index = findTaskIndex(req.taskId);
  if (index === -1) return taskNotFound(res, req.taskId);

  const existing = tasks[index];
  const { title, description, priority, completed } = req.validTask;

  const updated = {
    ...existing,
    title,
    description,
    priority,
    // id and createdAt are immutable; completion only changes if asked for.
    completed: completed === undefined ? existing.completed : completed,
  };

  tasks[index] = updated;
  return res.status(200).json(updated);
});

/** DELETE /api/tasks/:id - remove a task, no response body. */
router.delete('/:id', validateTaskId, (req, res) => {
  const index = findTaskIndex(req.taskId);
  if (index === -1) return taskNotFound(res, req.taskId);

  tasks.splice(index, 1);
  return res.status(204).send();
});

/** PATCH /api/tasks/:id/toggle - flip the completed flag. */
router.patch('/:id/toggle', validateTaskId, (req, res) => {
  const index = findTaskIndex(req.taskId);
  if (index === -1) return taskNotFound(res, req.taskId);

  const updated = { ...tasks[index], completed: !tasks[index].completed };
  tasks[index] = updated;
  return res.status(200).json(updated);
});

module.exports = router;
