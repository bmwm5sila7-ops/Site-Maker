import { useCallback, useState } from 'react';

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

const MAX_HISTORY = 50;

export function useHistory<T>(initialState: T | (() => T)) {
  const [state, setState] = useState<HistoryState<T>>(() => ({
    past: [],
    present:
      typeof initialState === 'function'
        ? (initialState as () => T)()
        : initialState,
    future: [],
  }));

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const set = useCallback((updater: T | ((prev: T) => T), recordHistory = true) => {
    setState((curr) => {
      const next =
        typeof updater === 'function' ? (updater as (prev: T) => T)(curr.present) : updater;
      if (Object.is(next, curr.present)) return curr;

      if (!recordHistory) {
        return { ...curr, present: next };
      }

      const newPast = [...curr.past, curr.present].slice(-MAX_HISTORY);
      return {
        past: newPast,
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      const newFuture = curr.future.slice(1);
      return {
        past: [...curr.past, curr.present].slice(-MAX_HISTORY),
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const reset = useCallback((freshState: T) => {
    setState({
      past: [],
      present: freshState,
      future: [],
    });
  }, []);

  return {
    state: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  };
}
