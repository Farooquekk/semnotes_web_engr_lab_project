import { useState, useEffect, useCallback } from 'react';
import { notesApi } from '../services/api';

export function useNotes(params = {}) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const key = JSON.stringify(params);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await notesApi.getAll(params);
      setNotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const createNote = async (data) => {
    const note = await notesApi.create(data);
    setNotes(prev => [note, ...prev]);
    return note;
  };

  const updateNote = async (id, data) => {
    const note = await notesApi.update(id, data);
    setNotes(prev => prev.map(n => n._id === id ? note : n));
    return note;
  };

  const duplicateNote = async (id) => {
    const note = await notesApi.duplicate(id);
    setNotes(prev => [note, ...prev]);
    return note;
  };

  const deleteNote = async (id) => {
    await notesApi.delete(id);
    setNotes(prev => prev.filter(n => n._id !== id));
  };

  const bulkDelete = async (ids) => {
    await notesApi.bulkDelete(ids);
    setNotes(prev => prev.filter(n => !ids.includes(n._id)));
  };

  const togglePin = async (id) => {
    const note = await notesApi.togglePin(id);
    setNotes(prev => prev.map(n => n._id === id ? note : n));
  };

  const toggleArchive = async (id) => {
    await notesApi.toggleArchive(id);
    setNotes(prev => prev.filter(n => n._id !== id));
  };

  return { notes, loading, error, refetch: fetchNotes, createNote, updateNote, duplicateNote, deleteNote, bulkDelete, togglePin, toggleArchive };
}
