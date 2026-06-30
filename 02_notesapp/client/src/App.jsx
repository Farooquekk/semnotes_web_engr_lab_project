import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useNotes } from './hooks/useNotes';
import { useFolders } from './hooks/useFolders';
import { useSemesters } from './hooks/useSemesters';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import NoteModal from './components/notes/NoteModal';
import HelpModal from './components/ui/HelpModal';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import NotesPage from './pages/NotesPage';
import SearchPage from './pages/SearchPage';
import ArchivesPage from './pages/ArchivesPage';
import SettingsPage from './pages/SettingsPage';
import SharedNotePage from './pages/SharedNotePage';

const pageTitles = {
  dashboard: 'Dashboard', notes: 'Notes', search: 'Search',
  archives: 'Archives', settings: 'Settings'
};

function AppShell() {
  const { view, activeSemester, activeFolder } = useApp();
  const { user, loading } = useAuth();
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const noteParams = {
    ...(activeFolder ? { folder: activeFolder } : activeSemester ? { semester: activeSemester } : {}),
    archived: 'false'
  };

  const { notes, createNote, updateNote, duplicateNote, deleteNote, bulkDelete, togglePin, toggleArchive } = useNotes(
    view === 'archives' ? { archived: 'true' } : noteParams
  );
  const { folders, createFolder, deleteFolder } = useFolders();
  const { semesters, createSemester } = useSemesters();

  if (loading) return <div className="app-loading"><div className="loading-spinner" /></div>;

  const isSharedPage = window.location.pathname.startsWith('/shared/');
  if (isSharedPage) return <SharedNotePage />;
  if (!user) return <AuthPage />;

  const handleSave = async (id, data) => {
    if (id) await updateNote(id, data);
    else await createNote(data);
  };

  const commonNoteProps = {
    onDelete: deleteNote,
    onTogglePin: togglePin,
    onToggleArchive: toggleArchive,
    onDuplicate: duplicateNote
  };

  return (
    <div className="app-layout">
      <Sidebar
        semesters={semesters}
        folders={folders}
        onCreateSemester={createSemester}
        onCreateFolder={createFolder}
        onDeleteFolder={deleteFolder}
        onHelpOpen={() => setHelpOpen(true)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="app-main">
        <Topbar title={pageTitles[view] || 'Notes'} onMenuToggle={() => setMobileOpen(o => !o)} />
        <main className="app-content">
          {view === 'dashboard' && <Dashboard notes={notes} folders={folders} {...commonNoteProps} />}
          {view === 'notes' && (
            <NotesPage notes={notes} folders={folders} semesters={semesters} onBulkDelete={bulkDelete} {...commonNoteProps} />
          )}
          {view === 'search' && <SearchPage {...commonNoteProps} />}
          {view === 'archives' && <ArchivesPage />}
          {view === 'settings' && <SettingsPage />}
        </main>
      </div>
      <NoteModal semesters={semesters} folders={folders} onSave={handleSave} />
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <AppShell />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
