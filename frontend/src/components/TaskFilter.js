import React from 'react';

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Completed' },
  { id: 'pending', label: 'Pending' },
];

function TaskFilter({ value, counts, onChange }) {
  return (
    <div className="task-filter" role="group" aria-label="Filter tasks">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={`filter-btn${value === filter.id ? ' is-active' : ''}`}
          aria-pressed={value === filter.id}
          data-testid={`filter-${filter.id}`}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
          <span className="filter-btn__count">{counts[filter.id]}</span>
        </button>
      ))}
    </div>
  );
}

export default TaskFilter;
