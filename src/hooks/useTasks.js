import { useCallback, useEffect, useReducer, useState } from 'react';
import { createId, createTask, tasksReducer } from '../lib/tasks.js';
import { STORAGE_KEYS, isStorageAvailable, loadTasks, parseTasks, saveTasks } from '../lib/storage.js';

/**
 * Owns the task list: loads it from localStorage, saves every change,
 * keeps other open tabs in sync, and remembers the last deletion for "Undo".
 */
export function useTasks() {
  const [tasks, dispatch] = useReducer(tasksReducer, undefined, loadTasks);
  const [lastDeleted, setLastDeleted] = useState(null);
  const [storageAvailable] = useState(isStorageAvailable);

  // Persist on every change.
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // If Cue is open in another tab, pick up its changes.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEYS.tasks) return;
      dispatch({ type: 'replace', tasks: parseTasks(event.newValue) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addTask = useCallback((input) => {
    const task = createTask(input);
    if (!task.title) return null;
    dispatch({ type: 'add', task });
    return task;
  }, []);

  const updateTask = useCallback((id, changes) => {
    dispatch({ type: 'update', id, changes, now: new Date().toISOString() });
  }, []);

  const toggleTask = useCallback((id) => {
    dispatch({ type: 'toggle', id, now: new Date().toISOString() });
  }, []);

  const removeTasks = useCallback(
    (ids) => {
      const idSet = new Set(ids);
      const entries = tasks.flatMap((task, index) => (idSet.has(task.id) ? [{ task, index }] : []));
      if (!entries.length) return;
      dispatch({ type: 'remove', ids: [...idSet] });
      setLastDeleted({ key: createId(), entries });
    },
    [tasks],
  );

  const deleteTask = useCallback((id) => removeTasks([id]), [removeTasks]);

  const clearCompleted = useCallback(
    () => removeTasks(tasks.filter((task) => task.completed).map((task) => task.id)),
    [tasks, removeTasks],
  );

  const undoDelete = useCallback(() => {
    if (!lastDeleted) return;
    dispatch({ type: 'restore', entries: lastDeleted.entries });
    setLastDeleted(null);
  }, [lastDeleted]);

  const dismissUndo = useCallback(() => setLastDeleted(null), []);

  return {
    tasks,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    undoDelete,
    dismissUndo,
    lastDeleted,
    storageAvailable,
  };
}
