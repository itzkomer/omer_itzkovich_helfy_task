import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import TaskItem from './TaskItem';
import { useCarousel, wrapIndex, shortestDelta } from '../hooks/useCarousel';
import '../styles/carousel.css';


const WINDOW_RADIUS = 3;
const SWIPE_THRESHOLD = 60;
const DRAG_SLOP = 4;


function slotStyle(offset) {
  return {
    '--offset': offset,
    // Keep the active card above its neighbours so its shadow reads correctly.
    zIndex: 10 - Math.abs(offset),
  };
}

function TaskList({ tasks, busyTaskId, onEdit, onDelete, onToggle }) {
  const count = tasks.length;
  const { virtualIndex, activeIndex, slots, animated, canLoop, next, prev, jumpTo } =
    useCarousel(count, WINDOW_RADIUS);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const activeTask = count > 0 ? tasks[activeIndex] : null;

  // --- keep the carousel anchored on the same task across list changes -----
  const lastActiveIdRef = useRef(null);
  const prevTasksRef = useRef(tasks);

  useLayoutEffect(() => {
    const prevTasks = prevTasksRef.current;

    // Normal render: just remember what is currently centred.
    if (prevTasks === tasks) {
      if (activeTask) lastActiveIdRef.current = activeTask.id;
      return;
    }

    prevTasksRef.current = tasks;

    if (count === 0) {
      lastActiveIdRef.current = null;
      return;
    }

    const wantedId = lastActiveIdRef.current;
    let target = wantedId == null ? -1 : tasks.findIndex((task) => task.id === wantedId);

    if (target === -1) {

      const previousOrdinal = prevTasks.length
        ? wrapIndex(virtualIndex, prevTasks.length)
        : 0;
      target = Math.min(previousOrdinal, count - 1);
    }


    const delta = shortestDelta(wrapIndex(virtualIndex, count), target, count);
    if (delta !== 0) {
      jumpTo(virtualIndex + delta);
      lastActiveIdRef.current = tasks[target].id;
    } else {
      lastActiveIdRef.current = tasks[wrapIndex(virtualIndex, count)].id;
    }
  });

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      }
    },
    [next, prev]
  );

  const handlePointerDown = useCallback(
    (event) => {
      suppressClickRef.current = false;
      if (!canLoop) return;
      // Never hijack a press that started on an interactive element.
      if (event.target.closest('button, a, input, textarea, select')) return;

      dragRef.current = { pointerId: event.pointerId, startX: event.clientX, dx: 0, moved: false };
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [canLoop]
  );

  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    drag.dx = event.clientX - drag.startX;
    if (Math.abs(drag.dx) > DRAG_SLOP) drag.moved = true;
    setDragOffset(drag.dx);
  }, []);

  const handlePointerEnd = useCallback(
    (event) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      dragRef.current = null;
      setIsDragging(false);
      setDragOffset(0);

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      if (drag.dx <= -SWIPE_THRESHOLD) next();
      else if (drag.dx >= SWIPE_THRESHOLD) prev();

      // A drag that ends on a card would otherwise fire that card's click.
      if (drag.moved) suppressClickRef.current = true;
    },
    [next, prev]
  );

  const handleClickCapture = useCallback((event) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  if (count === 0) {
    // Empty state: no slides, no controls.
    return (
      <div className="carousel carousel--empty">
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            ✓
          </div>
          <h3>Nothing here yet</h3>
          <p>Create a task on the left, or change the filter to see other tasks.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="carousel">
      <div
        className="carousel-viewport"
        role="region"
        aria-roledescription="carousel"
        aria-label="Tasks"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
        data-dragging={isDragging ? 'true' : 'false'}
      >
        <div
          className={`carousel-track${animated ? '' : ' is-static'}${
            isDragging ? ' is-dragging' : ''
          }`}
          style={{ transform: `translateX(${dragOffset}px)` }}
        >
          {slots.map((slot) => {
            const task = tasks[slot.index];
            const isActive = slot.offset === 0;

            return (
              // The virtual slot number is the key: slots that remain in the
              // window keep their DOM node and animate, so there is never a
              // re-mount in the visible area.
              <div
                key={slot.key}
                className={`carousel-slide${isActive ? ' is-active' : ''}`}
                style={slotStyle(slot.offset)}
                data-distance={Math.min(Math.abs(slot.offset), 3)}
                aria-hidden={isActive ? undefined : 'true'}
              >
                <TaskItem
                  task={task}
                  isActive={isActive}
                  isBusy={busyTaskId === task.id}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggle={onToggle}
                />
              </div>
            );
          })}
        </div>
      </div>

      {canLoop && (
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-btn"
            onClick={prev}
            aria-label="Previous task"
            data-testid="carousel-prev"
          >
            <span aria-hidden="true">‹</span>
          </button>

          <p className="carousel-counter" aria-live="polite" data-testid="carousel-counter">
            <span className="carousel-counter__current" data-testid="carousel-current">
              {activeIndex + 1}
            </span>
            <span className="carousel-counter__sep">/</span>
            <span data-testid="carousel-total">{count}</span>
          </p>

          <button
            type="button"
            className="carousel-btn"
            onClick={next}
            aria-label="Next task"
            data-testid="carousel-next"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskList;
