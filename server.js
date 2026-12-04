'use strict';

const express = require('express');
const cors = require('cors');

const taskRoutes = require('./routes/tasks');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api/tasks', taskRoutes);

// Order matters: unknown routes -> 404, then the central 500 handler.
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Helfy Task Manager API listening on http://localhost:${PORT}`);
});

module.exports = app;
