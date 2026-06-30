import { useState, useEffect, useRef } from 'react';
import { X, Download, Bold, Italic, List, Tag, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadNoteAsPdf } from '../../services/pdfExport';

const NOTE_TYPES = ['General', 'Assignment', 'Test', 'Project', 'Exam', 'Lab'];

export default function NoteModal({ semesters, folders, onSave }) {
  const { noteModal, closeNoteModal } = useApp();
  const { open, note, defaults = {} } = noteModal;
  const editorRef = useRef();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('General');
  const [semester, setSemester] = useState('');
  const [folder, setFolder] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    if (!open) return;
    if (note) {
      setTitle(note.title || '');
      setType(note.type || 'General');
      setSemester(note.semester?._id || note.semester || '');
      setFolder(note.folder?._id || note.folder || '');
      setTags(note.tags || []);
      if (editorRef.current) editorRef.current.innerHTML = note.content || '';
    } else {
      setTitle('');
      setType('General');
      setSemester(defaults.semester || '');
      setFolder(defaults.folder || '');
      setTags([]);
      if (editorRef.current) editorRef.current.innerHTML = '';
    }
    setError('');
    setWordCount(0);
  }, [open, note?._id]);

  const getContent = () => editorRef.current?.innerHTML || '';

  const countWords = () => {
    const text = editorRef.current?.innerText?.trim() || '';
    setWordCount(text ? text.split(/\s+/).length : 0);
  };

  const execFormat = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t) && tags.length < 8) {
      setTags(prev => [...prev, t]);
    }
    setTagInput('');
  };

  const removeTag = (t) => setTags(prev => prev.filter(x => x !== t));

  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); }
  };

  const filteredFolders = semester
    ? folders.filter(f => (f.semester?._id || f.semester) === semester)
    : folders;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = getContent();
    if (!title.trim()) { setError('Title is required'); return; }
    if (!content.trim()) { setError('Content is required'); return; }
    setSaving(true);
    try {
      await onSave(note?._id, { title: title.trim(), content, type, tags, ...(semester && { semester }), ...(folder && { folder }) });
      closeNoteModal();
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={closeNoteModal}>
      <div className="note-modal" onClick={e => e.stopPropagation()}>
        <div className="note-modal-header">
          <h2>{note ? 'Edit Note' : 'New Note'}</h2>
          <div className="note-modal-actions">
            {note && (
              <button className="icon-btn" onClick={() => downloadNoteAsPdf({ ...note, title, content: getContent(), type })} title="Download PDF">
                <Download size={16} />
              </button>
            )}
            <button className="icon-btn" onClick={closeNoteModal}><X size={18} /></button>
          </div>
        </div>

        <form className="note-form" onSubmit={handleSubmit}>
          <input
            className="note-title-input"
            placeholder="Note title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <div className="note-meta-row">
            <select className="meta-select" value={type} onChange={e => setType(e.target.value)}>
              {NOTE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="meta-select" value={semester} onChange={e => { setSemester(e.target.value); setFolder(''); }}>
              <option value="">No semester</option>
              {semesters.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <select className="meta-select" value={folder} onChange={e => setFolder(e.target.value)}>
              <option value="">No folder</option>
              {filteredFolders.map(f => <option key={f._id} value={f._id}>{f.name} ({f.type})</option>)}
            </select>
          </div>

          <div className="editor-toolbar">
            <button type="button" className="toolbar-btn" onClick={() => execFormat('bold')} title="Bold"><Bold size={14} /></button>
            <button type="button" className="toolbar-btn" onClick={() => execFormat('italic')} title="Italic"><Italic size={14} /></button>
            <button type="button" className="toolbar-btn" onClick={() => execFormat('insertUnorderedList')} title="List"><List size={14} /></button>
            <div className="toolbar-divider" />
            <span className="wordcount-display">{wordCount} words</span>
          </div>

          <div
            ref={editorRef}
            className="note-editor"
            contentEditable
            suppressContentEditableWarning
            onInput={countWords}
            data-placeholder="Write your note here..."
          />

          <div className="tags-section">
            <div className="tags-list">
              {tags.map(t => (
                <span key={t} className="tag-chip">
                  <Tag size={10} />{t}
                  <button type="button" className="tag-remove" onClick={() => removeTag(t)}>×</button>
                </span>
              ))}
            </div>
            <div className="tag-input-row">
              <input
                className="tag-input"
                placeholder="Add tag..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleTagKey}
              />
              <button type="button" className="icon-btn-sm" onClick={addTag}><Plus size={13} /></button>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="note-form-footer">
            <button type="button" className="btn-secondary" onClick={closeNoteModal}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : note ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
