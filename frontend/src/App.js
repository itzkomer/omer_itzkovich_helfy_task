import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm';
import TaskFilter from './components/TaskFilter';
import TaskList from './components/TaskList';
import ConfirmDialog from './components/ConfirmDialog';
import * as taskService from './services/taskService';
import './styles/App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [filter, setFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const loadTasks = useCallback(async () => {
    setStatus('loading');
    setLoadError(null);
    try {
      const data = await taskService.getTasks();
      setTasks(data);
      setStatus('ready');
    } catch (error) {
      setLoadError(error.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      completed: tasks.filter((task) => task.completed).length,
      pending: tasks.filter((task) => !task.completed).length,
    }),
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    if (filter === 'pending') return tasks.filter((task) => !task.completed);
    return tasks.slice();
  }, [tasks, filter]);

  // --- mutations ----------------------------------------------------------
  const handleCreate = async (values) => {
    setActionError(null);
    setIsSubmitting(true);
    try {
      const created = await taskService.createTask(values);
      setTasks((prev) => [...prev, created]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (values) => {
    setActionError(null);
    setIsSubmitting(true);
    try {
      const updated = await taskService.updateTask(editingTask.id, {
        ...values,
        completed: editingTask.completed,
      });
      setTasks((prev) => prev.map((task) => (task.id === updated.id ? updated : task)));
      setEditingTask(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    setActionError(null);
    setBusyTaskId(task.id);
    try {
      const updated = await taskService.toggleTask(task.id);
      setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      // Keep the edit form in sync if the task being edited was toggled.
      setEditingTask((current) => (current && current.id === updated.id ? updated : current));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    const task = taskToDelete;
    setActionError(null);
    setBusyTaskId(task.id);
    try {
      await taskService.deleteTask(task.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
      setTaskToDelete(null);
      setEditingTask((current) => (current && current.id === task.id ? null : current));
    } catch (error) {
      setActionError(error.message);
      setTaskToDelete(null);
    } finally {
      setBusyTaskId(null);
    }
  };

  const isEmpty = status === 'ready' && visibleTasks.length === 0;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__mark" aria-hidden="true">
            ✓
          </span>
          <div>
            <h1>Helfy Task Manager</h1>
          </div>
        </div>
        <div className="app-header__stats">
          <div className="stat">
            <span className="stat__value">{counts.all}</span>
            <span className="stat__label">Total</span>
          </div>
          <div className="stat">
            <span className="stat__value">{counts.pending}</span>
            <span className="stat__label">Pending</span>
          </div>
          <div className="stat">
            <span className="stat__value">{counts.completed}</span>
            <span className="stat__label">Done</span>
          </div>
        </div>
      </header>

      <main className="app-body">
        <aside className="panel panel--form">
          <TaskForm
            // Remounting on id change is what prepopulates the edit form.
            key={editingTask ? `edit-${editingTask.id}` : 'create'}
            task={editingTask}
            isSubmitting={isSubmitting}
            onSubmit={editingTask ? handleUpdate : handleCreate}
            onCancel={() => setEditingTask(null)}
          />
        </aside>

        <section className="panel panel--list" aria-label="Task list">
          <div className="panel__toolbar">
            <TaskFilter value={filter} counts={counts} onChange={setFilter} />
          </div>

          {actionError && (
            <div className="form-banner form-banner--error" role="alert">
              <span>{actionError}</span>
              <button type="button" className="btn btn--tiny" onClick={() => setActionError(null)}>
                Dismiss
              </button>
            </div>
          )}

          {status === 'loading' && (
            <div className="state-block" data-testid="loading-state">
              <span className="spinner" aria-hidden="true" />
              <p>Loading tasks…</p>
            </div>
          )}

          {status === 'error' && (
            <div className="state-block state-block--error" data-testid="error-state">
              <h3>Could not load your tasks</h3>
              <p>{loadError}</p>
              <button type="button" className="btn btn--primary" onClick={loadTasks}>
                Try again
              </button>
            </div>
          )}

          {status === 'ready' && (
            <TaskList
              tasks={visibleTasks}
              busyTaskId={busyTaskId}
              onEdit={setEditingTask}
              onDelete={setTaskToDelete}
              onToggle={handleToggle}
            />
          )}

          {isEmpty && filter !== 'all' && (
            <p className="panel__note">
              No tasks match the “{filter}” filter.{' '}
              <button type="button" className="link-btn" onClick={() => setFilter('all')}>
                Show all
              </button>
            </p>
          )}
        </section>
      </main>

      {taskToDelete && (
        <ConfirmDialog
          title="Delete this task?"
          message={`“${taskToDelete.title}” will be removed permanently. This cannot be undone.`}
          confirmLabel="Delete"
          isBusy={busyTaskId === taskToDelete.id}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </div>
  );
}

export default App;
