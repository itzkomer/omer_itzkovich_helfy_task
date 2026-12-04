'use strict';

/**
 * Request validation middleware.
 *
 * Every rule here is mirrored by the frontend form so the user gets instant
 * feedback, but the server never trusts the client and re-checks everything.
 */

const PRIORITIES = ['low', 'medium', 'high'];
const TITLE_MIN_LENGTH = 1;
const TITLE_MAX_LENGTH = 100;

/**
 * Builds the standard 400 payload: a human readable `error` plus the raw list
 * of problems so a client can map them back to individual fields.
 */
function badRequest(res, errors) {
  return res.status(400).json({
    error: `Invalid task data: ${errors.join('; ')}.`,
    details: errors,
  });
}

/**
 * Validates `:id` route params. Ids are positive integers; anything else
 * (0, -3, 1.5, "abc", "") is a client mistake, not a missing resource.
 */
function validateTaskId(req, res, next) {
  const raw = req.params.id;
  const id = Number(raw);

  if (raw === '' || raw === undefined || !Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: `Invalid task id "${raw}". The id must be a positive integer.`,
      details: ['id must be a positive integer'],
    });
  }

  req.taskId = id;
  return next();
}

/**
 * Validates the body of POST / PUT requests and normalises it onto
 * `req.validTask` so route handlers only ever see clean data.
 */
function validateTaskPayload(req, res, next) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { title, description, priority, completed } = body;
  const errors = [];

  // --- title: required, trimmed, 1-100 characters -------------------------
  if (title === undefined || title === null) {
    errors.push('title is required');
  } else if (typeof title !== 'string') {
    errors.push('title must be a string');
  } else {
    const trimmed = title.trim();
    if (trimmed.length < TITLE_MIN_LENGTH) {
      errors.push('title must contain at least 1 non-whitespace character');
    } else if (trimmed.length > TITLE_MAX_LENGTH) {
      errors.push(
        `title must be at most ${TITLE_MAX_LENGTH} characters (received ${trimmed.length})`
      );
    }
  }

  // --- description: optional string, defaults to "" -----------------------
  if (description !== undefined && description !== null && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  // --- priority: optional, one of low | medium | high ---------------------
  if (priority !== undefined && priority !== null) {
    if (typeof priority !== 'string' || !PRIORITIES.includes(priority)) {
      errors.push(`priority must be one of: ${PRIORITIES.join(', ')}`);
    }
  }

  // --- completed: only accepted on updates, must be boolean ---------------
  if (completed !== undefined && completed !== null && typeof completed !== 'boolean') {
    errors.push('completed must be a boolean');
  }

  if (errors.length > 0) {
    return badRequest(res, errors);
  }

  req.validTask = {
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    priority: priority === undefined || priority === null ? 'medium' : priority,
    // `undefined` means "caller did not ask to change completion"
    completed: typeof completed === 'boolean' ? completed : undefined,
  };

  return next();
}

module.exports = {
  PRIORITIES,
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  validateTaskId,
  validateTaskPayload,
};
