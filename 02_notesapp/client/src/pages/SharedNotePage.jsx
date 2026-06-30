import { useEffect, useState } from 'react';
import { BookOpen, Download, Calendar, Tag, AlertCircle } from 'lucide-react';
import { sharedApi } from '../services/api';
import { downloadNoteAsPdf } from '../services/pdfExport';

export default function SharedNotePage() {
  const token = window.location.pathname.split('/shared/')[1];
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setError('Invalid link'); setLoading(false); return; }
    sharedApi.getNote(token)
      .then(setNote)
      .catch(() => setError('This note is not available or the link has been revoked.'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return (
    <div className="shared-page"><div className="app-loading"><div className="loading-spinner" /></div></div>
  );

  if (error) return (
    <div className="shared-page">
      <div className="shared-error">
        <AlertCircle size={40} style={{ color: '#ef4444' }} />
        <h2>Link not available</h2>
        <p>{error}</p>
      </div>
    </div>
  );

  return (
    <div className="shared-page">
      <div className="shared-topbar">
        <div className="brand-row">
          <div className="brand-icon"><BookOpen size={16} /></div>
          <span className="brand-name">SemNotes</span>
        </div>
        <button className="btn-primary" onClick={() => downloadNoteAsPdf(note)}>
          <Download size={15} /> Download PDF
        </button>
      </div>

      <div className="shared-content">
        <div className="shared-meta">
          <span className="note-type-badge" style={{ background: '#eef2ff', color: '#6366f1', borderColor: '#c7d2fe', border: '1px solid' }}>
            {note.type}
          </span>
          {note.folder && (
            <span className="shared-meta-item">
              <span className="folder-dot-sm" style={{ background: note.folder.color }} />
              {note.folder.name}
            </span>
          )}
          {note.semester && <span className="shared-meta-item">{note.semester.name}</span>}
          <span className="shared-meta-item">
            <Calendar size={12} />
            {new Date(note.updatedAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
          </span>
          {note.wordCount > 0 && <span className="shared-meta-item">{note.wordCount} words</span>}
          {note.author && <span className="shared-meta-item">by {note.author}</span>}
        </div>

        <h1 className="shared-title">{note.title}</h1>

        {note.tags?.length > 0 && (
          <div className="shared-tags">
            {note.tags.map(t => (
              <span key={t} className="tag-chip"><Tag size={10} />{t}</span>
            ))}
          </div>
        )}

        <div className="shared-body" dangerouslySetInnerHTML={{ __html: note.content }} />
      </div>
    </div>
  );
}
