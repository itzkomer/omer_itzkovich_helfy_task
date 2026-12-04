import React, { useState } from 'react';

export const PRIORITIES = ['low', 'medium', 'high'];
export const TITLE_MAX_LENGTH = 100;

const EMPTY_VALUES = { title: '', description: '', priority: 'medium' };

function validate(values) {
  const errors = {};
  const title = values.title.trim();

  if (title.length < 1) {
    errors.title = 'Title is required.';
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be at most ${TITLE_MAX_LENGTH} characters (currently ${title.length}).`;
  }

  if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Priority must be low, medium or high.';
  }

  return errors;
}


function TaskForm({ task, onSubmit, onCancel, isSubmitting }) {
  const isEditing = Boolean(task);

  const [values, setValues] = useState(
    task
      ? { title: task.title, description: task.description || '', priority: task.priority }
      : EMPTY_VALUES
  );
  const [errors, setErrors] = useState({});
  // Only show validation messages once the user has tried to submit or left a field.
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const showError = (field) => (touched[field] ? errors[field] : undefined);

  const handleChange = (field) => (event) => {
    const nextValues = { ...values, [field]: event.target.value };
    setValues(nextValues);
    setErrors(validate(nextValues));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ title: true, description: true, priority: true });

    if (Object.keys(nextErrors).length > 0) return;

    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
      });

      // Creating clears the form; editing is closed by the parent.
      if (!isEditing) {
        setValues(EMPTY_VALUES);
        setTouched({});
        setErrors({});
      }
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  const titleError = showError('title');
  const priorityError = showError('priority');

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form__head">
        <h2>{isEditing ? 'Edit task' : 'New task'}</h2>
        {isEditing && <span className="task-form__badge">#{task.id}</span>}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="task-title">
          Title <span className="field__required">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          className={`field__input${titleError ? ' has-error' : ''}`}
          type="text"
          value={values.title}
          onChange={handleChange('title')}
          onBlur={handleBlur('title')}
          placeholder="What needs to be done?"
          autoComplete="off"
          aria-invalid={titleError ? 'true' : 'false'}
          aria-describedby={titleError ? 'task-title-error' : undefined}
        />
        {titleError && (
          <span className="field__error" role="alert" id="task-title-error">
            {titleError}
          </span>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="task-description">
          Description
        </label>
        <textarea
          id="task-description"
          name="description"
          className="field__input field__input--textarea"
          rows={4}
          value={values.description}
          onChange={handleChange('description')}
          placeholder="Optional details…"
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="task-priority">
          Priority
        </label>
        <select
          id="task-priority"
          name="priority"
          className={`field__input field__input--select${priorityError ? ' has-error' : ''}`}
          value={values.priority}
          onChange={handleChange('priority')}
          onBlur={handleBlur('priority')}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        {priorityError && (
          <span className="field__error" role="alert">
            {priorityError}
          </span>
        )}
      </div>

      {submitError && (
        <p className="form-banner form-banner--error" role="alert">
          {submitError}
        </p>
      )}

      <div className="task-form__actions">
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add task'}
        </button>
        {isEditing && (
          <button
            type="button"
            className="btn btn--subtle"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;