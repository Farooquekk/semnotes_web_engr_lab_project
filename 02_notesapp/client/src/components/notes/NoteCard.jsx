import { useState, useRef, useEffect } from 'react';
import { Pin, Trash2, Archive, Download, MoreVertical, Copy, Share2, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadNoteAsPdf } from '../../services/pdfExport';
import { notesApi } from '../../services/api';

const typeColors = {
  Assignment: { bg: '#eef2ff', text: '#6366f1', border: '#c7d2fe' },
  Test:       { bg: '#fff1f2', text: '#e11d48', border: '#fecdd3' },
  Project:    { bg: '#fefce8', text: '#d97706', border: '#fde68a' },
  Exam:       { bg: '#fff7ed', text: '#ea580c', border: '#fed7aa' },
  Lab:        { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' },
  General:    { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' }
};

// Show relative time like "2h ago", "3d ago", "just now"
function formatRelativeTime(dateStr) {
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1)   return 'just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7)   return `${diffDays}d ago`;

  // Beyond a week - show actual date
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

export default function NoteCard({ note, onDelete, onTogglePin, onToggleArchive, onDuplicate, selected, onSelect, selectionMode }) {
  const { openEditNote } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const menuRef = useRef();
  const colors = typeColors[note.type] || typeColors.General;

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleShare = async () => {
    setShareLoading(true);
    try {
      const { shareToken } = await notesApi.share(note._id);
      const url = `${window.location.origin}/shared/${shareToken}`;
      await navigator.clipboard.writeText(url);
      alert('Share link copied to clipboard!');
    } catch {
      alert('Could not create share link');
    } finally {
      setShareLoading(false);
      setMenuOpen(false);
    }
  };

  const handleCardClick = () => {
    if (selectionMode) { onSelect(note._id); return; }
    openEditNote(note);
  };

  return (
    <div className={`note-card ${note.pinned ? 'pinned' : ''} ${selected ? 'selected' : ''}`}>
      {selectionMode && (
        <div className="note-checkbox">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(note._id)}
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      <div className="note-card-header">
        <span className="note-type-badge" style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}>
          {note.type}
        </span>
        <span className="note-time">{formatRelativeTime(note.updatedAt || note.createdAt)}</span>
      </div>

      <div className="note-card-body" onClick={handleCardClick}>
        <h3 className="note-title">{note.title}</h3>
        <p className="note-preview">{note.content.replace(/<[^>]*>/g, ' ')}</p>
      </div>

      {note.tags?.length > 0 && (
        <div className="note-tags">
          {note.tags.slice(0, 3).map(tag => (
            <span key={tag} className="note-tag"><Tag size={9} />{tag}</span>
          ))}
          {note.tags.length > 3 && <span className="note-tag">+{note.tags.length - 3}</span>}
        </div>
      )}

      <div className="note-folder-tag">
        {note.folder && (
          <>
            <span className="folder-dot-sm" style={{ background: note.folder.color }} />
            <span>{note.folder.name}</span>
          </>
        )}
        {note.wordCount > 0 && (
          <span className="note-wordcount" style={{ marginLeft: note.folder ? 'auto' : '0' }}>
            {note.wordCount} words
          </span>
        )}
      </div>

      <div className="note-card-footer">
        <button
          className={`icon-btn-sm ${note.pinned ? 'active' : ''}`}
          onClick={() => onTogglePin(note._id)}
          title={note.pinned ? 'Unpin' : 'Pin'}
        >
          <Pin size={13} />
        </button>

        <div className="menu-wrap" ref={menuRef}>
          <button className="icon-btn-sm" onClick={() => setMenuOpen(o => !o)}>
            <MoreVertical size={13} />
          </button>
          {menuOpen && (
            <div className="dropdown-menu">
              <button onClick={() => { downloadNoteAsPdf(note); setMenuOpen(false); }}>
                <Download size={13} /> Download PDF
              </button>
              <button onClick={handleShare} disabled={shareLoading}>
                <Share2 size={13} /> {shareLoading ? 'Copying...' : 'Copy Share Link'}
              </button>
              <button onClick={() => { onDuplicate(note._id); setMenuOpen(false); }}>
                <Copy size={13} /> Duplicate
              </button>
              <button onClick={() => { onToggleArchive(note._id); setMenuOpen(false); }}>
                <Archive size={13} /> {note.archived ? 'Unarchive' : 'Archive'}
              </button>
              <button className="danger" onClick={() => { onDelete(note._id); setMenuOpen(false); }}>
                <Trash2 size={13} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}