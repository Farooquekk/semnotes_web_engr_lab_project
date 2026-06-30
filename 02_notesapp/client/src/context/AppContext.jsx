import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [activeSemester, setActiveSemester] = useState(null);
  const [activeFolder, setActiveFolder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState('dashboard');
  const [noteModal, setNoteModal] = useState({ open: false, note: null });

  const openNewNote = useCallback((defaults = {}) => {
    setNoteModal({ open: true, note: null, defaults });
  }, []);

  const openEditNote = useCallback((note) => {
    setNoteModal({ open: true, note });
  }, []);

  const closeNoteModal = useCallback(() => {
    setNoteModal({ open: false, note: null });
  }, []);

  return (
    <AppContext.Provider value={{
      activeSemester, setActiveSemester,
      activeFolder, setActiveFolder,
      searchQuery, setSearchQuery,
      view, setView,
      noteModal, openNewNote, openEditNote, closeNoteModal
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
