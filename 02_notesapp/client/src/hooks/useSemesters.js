import { useState, useEffect } from 'react';
import { semestersApi } from '../services/api';

export function useSemesters() {
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSemesters = async () => {
    setLoading(true);
    try {
      const data = await semestersApi.getAll();
      setSemesters(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, []);

  const createSemester = async (data) => {
    const sem = await semestersApi.create(data);
    setSemesters(prev => [...prev, sem].sort((a, b) => a.number - b.number));
    return sem;
  };

  const deleteSemester = async (id) => {
    await semestersApi.delete(id);
    setSemesters(prev => prev.filter(s => s._id !== id));
  };

  return { semesters, loading, refetch: fetchSemesters, createSemester, deleteSemester };
}
