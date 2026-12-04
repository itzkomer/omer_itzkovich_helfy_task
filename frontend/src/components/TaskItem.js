import React from 'react';
import '../styles/TaskItem.css';

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function TaskItem({ task, isActive, isBusy, onEdit, onDelete, onToggle }) {
  // Off-centre cards are decorative duplicates: hide them from assistive tech
  // and keep them out of the tab order.
  const tabIndex = isActive ? 0 : -1;

  return (
    <article
      className={`task-card priority-${task.priority}${task.completed ? ' is-completed' : ''}`}
      data-task-id={task.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <header className="task-card__header">
        <span className={`priority-pill priority-pill--${task.priority}`}>
          {PRIORITY_LABELS[task.priority] || task.priority}
        </span>
        <span className={`status-pill${task.completed ? ' status-pill--done' : ''}`}>
          {task.completed ? 'Completed' : 'Pending'}
        </span>
      </header>

      <h3 className="task-card__title" title={task.title}>
        {task.title}
      </h3>

      <p className={`task-card__description${task.description ? '' : ' is-empty'}`}>
        {task.description || 'No description'}
      </p>

      <footer className="task-card__footer">
        <time className="task-card__date" dateTime={task.createdAt}>
          Created {formatDate(task.createdAt)}
        </time>

        <div className="task-card__actions">
          <button
            type="button"
            className="btn btn--ghost"
            tabIndex={tabIndex}
            disabled={isBusy}
            onClick={() => onToggle(task)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
          >
            {task.completed ? 'Undo' : 'Done'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            tabIndex={tabIndex}
            disabled={isBusy}
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--danger"
            tabIndex={tabIndex}
            disabled={isBusy}
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
          >
            Delete
          </button>
        </div>
      </footer>
    </article>
  );
}

export default TaskItem;
