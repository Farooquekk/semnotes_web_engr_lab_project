import { useState } from 'react';
import { LayoutGrid, List, Trash2, X } from 'lucide-react';
import NoteCard from '../components/notes/NoteCard';
import { useApp } from '../context/AppContext';
import { notesApi } from '../services/api';

const NOTE_TYPES = ['All', 'Assignment', 'Test', 'Project', 'Exam', 'Lab', 'General'];

export default function NotesPage({ notes, folders, semesters, onDelete, onTogglePin, onToggleArchive, onDuplicate, onBulkDelete }) {
  const { activeFolder, activeSemester, openNewNote } = useApp();
  const [typeFilter, setTypeFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('');
  const [layout, setLayout] = useState('grid');
  const [selected, setSelected] = useState([]);

  const folder = folders.find(f => f._id === activeFolder);
  const semester = semesters.find(s => s._id === activeSemester);

  const allTags = [...new Set(notes.flatMap(n => n.tags || []))];

  const filtered = notes.filter(n => {
    if (typeFilter !== 'All' && n.type !== typeFilter) return false;
    if (tagFilter && !(n.tags || []).includes(tagFilter)) return false;
    return true;
  });

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const selectionMode = selected.length > 0;

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selected.length} notes?`)) return;
    await onBulkDelete(selected);
    setSelected([]);
  };

  const title = folder ? folder.name : semester ? semester.name : 'All Notes';
  const subtitle = folder
    ? `${folder.type} · ${filtered.length} notes`
    : semester
    ? `${filtered.length} notes`
    : `${filtered.length} notes`;

  return (
    <div className="notes-page">
      <div className="notes-page-header">
        <div>
          <h2 className="notes-page-title">{title}</h2>
          <p className="notes-page-sub">{subtitle}</p>
        </div>
        <button className="btn-primary" onClick={() => openNewNote({ semester: activeSemester, folder: activeFolder })}>
          New Note
        </button>
      </div>

      {selectionMode && (
        <div className="bulk-bar">
          <span>{selected.length} selected</span>
          <button className="btn-danger" onClick={handleBulkDelete}>
            <Trash2 size={14} /> Delete selected
          </button>
          <button className="icon-btn" onClick={() => setSelected([])}><X size={16} /></button>
        </div>
      )}

      <div className="notes-toolbar">
        <div className="type-filters">
          {NOTE_TYPES.map(t => (
            <button key={t} className={`type-filter-btn ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="layout-btns">
          <button className={`icon-btn ${layout === 'grid' ? 'active' : ''}`} onClick={() => setLayout('grid')}><LayoutGrid size={15} /></button>
          <button className={`icon-btn ${layout === 'list' ? 'active' : ''}`} onClick={() => setLayout('list')}><List size={15} /></button>
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="tag-filters">
          <button className={`tag-filter-btn ${!tagFilter ? 'active' : ''}`} onClick={() => setTagFilter('')}>All</button>
          {allTags.map(t => (
            <button key={t} className={`tag-filter-btn ${tagFilter === t ? 'active' : ''}`} onClick={() => setTagFilter(t === tagFilter ? '' : t)}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No notes here yet.</p>
          <button className="btn-primary" onClick={() => openNewNote({ semester: activeSemester, folder: activeFolder })}>Add a note</button>
        </div>
      ) : (
        <div className={layout === 'grid' ? 'notes-grid' : 'notes-list'}>
          {filtered.map(note => (
            <NoteCard
              key={note._id}
              note={note}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
              onToggleArchive={onToggleArchive}
              onDuplicate={onDuplicate}
              selected={selected.includes(note._id)}
              onSelect={toggleSelect}
              selectionMode={selectionMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
