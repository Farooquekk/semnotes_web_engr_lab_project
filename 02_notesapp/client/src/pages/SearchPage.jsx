import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { notesApi } from '../services/api';
import NoteCard from '../components/notes/NoteCard';

export default function SearchPage({ onDelete, onTogglePin, onToggleArchive, onDuplicate }) {
  const { searchQuery } = useApp();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await notesApi.getAll({ search: searchQuery });
        setResults(data);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="notes-page">
      <div className="notes-page-header">
        <div>
          <h2 className="notes-page-title">Search</h2>
          {searchQuery && <p className="notes-page-sub">{results.length} result{results.length !== 1 ? 's' : ''} for "{searchQuery}"</p>}
        </div>
      </div>
      {!searchQuery && <div className="empty-state"><p>Start typing to search your notes, titles, content and tags.</p></div>}
      {loading && <div className="loading-text">Searching...</div>}
      {!loading && results.length > 0 && (
        <div className="notes-grid">
          {results.map(note => (
            <NoteCard key={note._id} note={note} onDelete={onDelete} onTogglePin={onTogglePin} onToggleArchive={onToggleArchive} onDuplicate={onDuplicate} onSelect={() => {}} />
          ))}
        </div>
      )}
      {!loading && searchQuery && results.length === 0 && (
        <div className="empty-state"><p>No notes match "{searchQuery}".</p></div>
      )}
    </div>
  );
}
