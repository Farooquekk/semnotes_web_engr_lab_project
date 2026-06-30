import { useEffect, useState } from 'react';
import { notesApi } from '../services/api';
import NoteCard from '../components/notes/NoteCard';

export default function ArchivesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchArchived = async () => {
    setLoading(true);
    try { const data = await notesApi.getAll({ archived: 'true' }); setNotes(data); }
    catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchArchived(); }, []);

  const handleUnarchive = async (id) => {
    await notesApi.toggleArchive(id);
    setNotes(prev => prev.filter(n => n._id !== id));
  };

  const handleDelete = async (id) => {
    await notesApi.delete(id);
    setNotes(prev => prev.filter(n => n._id !== id));
  };

  const handleDuplicate = async (id) => {
    const note = await notesApi.duplicate(id);
    setNotes(prev => [note, ...prev]);
  };

  return (
    <div className="notes-page">
      <div className="notes-page-header">
        <div>
          <h2 className="notes-page-title">Archives</h2>
          <p className="notes-page-sub">{notes.length} archived note{notes.length !== 1 ? 's' : ''}</p>
        </div>
      </div>
      {loading && <div className="loading-text">Loading...</div>}
      {!loading && notes.length === 0 && <div className="empty-state"><p>No archived notes.</p></div>}
      {!loading && notes.length > 0 && (
        <div className="notes-grid">
          {notes.map(note => (
            <NoteCard key={note._id} note={note} onDelete={handleDelete} onTogglePin={() => {}} onToggleArchive={handleUnarchive} onDuplicate={handleDuplicate} onSelect={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}
