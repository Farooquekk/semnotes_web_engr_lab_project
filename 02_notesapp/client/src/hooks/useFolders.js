import { useState, useEffect, useCallback } from 'react';
import { foldersApi } from '../services/api';

export function useFolders(semesterId = null) {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFolders = useCallback(async () => {
    setLoading(true);
    try {
      const params = semesterId ? { semester: semesterId } : {};
      const data = await foldersApi.getAll(params);
      setFolders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [semesterId]);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  const createFolder = async (data) => {
    const folder = await foldersApi.create(data);
    setFolders(prev => [folder, ...prev]);
    return folder;
  };

  const deleteFolder = async (id) => {
    await foldersApi.delete(id);
    setFolders(prev => prev.filter(f => f._id !== id));
  };

  return { folders, loading, refetch: fetchFolders, createFolder, deleteFolder };
}
