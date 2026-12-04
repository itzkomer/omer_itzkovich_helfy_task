import { useCallback, useEffect, useRef, useState } from 'react';

export function wrapIndex(value, length) {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

export function shortestDelta(from, to, length) {
  if (length <= 0) return 0;
  let delta = (to - from) % length;
  if (delta > length / 2) delta -= length;
  else if (delta < -length / 2) delta += length;
  return delta;
}


export function useCarousel(length, radius = 3) {
  const [virtualIndex, setVirtualIndex] = useState(0);
  // `false` for exactly one paint when we need to reposition without sliding.
  const [animated, setAnimated] = useState(true);
  const framesRef = useRef([]);

  const canLoop = length > 1;

  const move = useCallback(
    (delta) => {
      if (!canLoop) return;
      setAnimated(true);
      setVirtualIndex((current) => current + delta);
    },
    [canLoop]
  );

  const next = useCallback(() => move(1), [move]);
  const prev = useCallback(() => move(-1), [move]);

  const jumpTo = useCallback((value) => {
    setAnimated(false);
    setVirtualIndex(value);
  }, []);


  useEffect(() => {
    if (animated) return undefined;

    const frames = framesRef.current;
    frames.push(
      requestAnimationFrame(() => {
        frames.push(requestAnimationFrame(() => setAnimated(true)));
      })
    );

    return () => {
      frames.forEach(cancelAnimationFrame);
      framesRef.current = [];
    };
  }, [animated]);

  const activeIndex = wrapIndex(virtualIndex, length);

  const slots = [];
  if (length > 0) {
    const effectiveRadius = canLoop ? radius : 0;
    for (let offset = -effectiveRadius; offset <= effectiveRadius; offset += 1) {
      const slot = virtualIndex + offset;
      slots.push({ key: slot, offset, index: wrapIndex(slot, length) });
    }
  }

  return { virtualIndex, activeIndex, slots, animated, canLoop, next, prev, jumpTo };
}
